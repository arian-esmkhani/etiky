package repo

import (
	"context"
	"fiber-app/dto"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const notificationPageSize = 15

type notificationRepo struct {
	db *pgxpool.Pool
}

func NewNotificationRepo(db *pgxpool.Pool) INotificationRepo {
	return &notificationRepo{db: db}
}

func (r *notificationRepo) List(ctx context.Context, userId uint64, page uint8) (dto.NotificationList, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, kind, title, body, link, read_at IS NOT NULL, created_at
		FROM notifications
		WHERE user_id = $1
		ORDER BY created_at DESC, id DESC
		LIMIT $2 OFFSET $3
	`, userId, notificationPageSize+1, int(page)*notificationPageSize)
	if err != nil {
		return dto.NotificationList{}, fmt.Errorf("failed to list notifications: %w", err)
	}

	items, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.UserNotification])
	if err != nil {
		return dto.NotificationList{}, fmt.Errorf("failed to scan notifications: %w", err)
	}

	hasNext := len(items) > notificationPageSize
	if hasNext {
		items = items[:notificationPageSize]
	}
	return dto.NotificationList{Notifications: items, HasNext: hasNext}, nil
}

func (r *notificationRepo) UnreadCount(ctx context.Context, userId uint64) (uint64, error) {
	var n uint64
	err := r.db.QueryRow(ctx,
		`SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL`, userId).Scan(&n)
	if err != nil {
		return 0, fmt.Errorf("failed to count unread notifications: %w", err)
	}
	return n, nil
}

// MarkRead is idempotent and only touches the user's own notifications.
func (r *notificationRepo) MarkRead(ctx context.Context, userId, id uint64) error {
	_, err := r.db.Exec(ctx,
		`UPDATE notifications SET read_at = NOW() WHERE id = $1 AND user_id = $2 AND read_at IS NULL`, id, userId)
	if err != nil {
		return fmt.Errorf("failed to mark notification read: %w", err)
	}
	return nil
}

func (r *notificationRepo) MarkAllRead(ctx context.Context, userId uint64) error {
	_, err := r.db.Exec(ctx,
		`UPDATE notifications SET read_at = NOW() WHERE user_id = $1 AND read_at IS NULL`, userId)
	if err != nil {
		return fmt.Errorf("failed to mark all notifications read: %w", err)
	}
	return nil
}

func (r *notificationRepo) Send(ctx context.Context, n dto.NotificationSendReq, number string) (int64, error) {
	tag, err := r.db.Exec(ctx, `
		INSERT INTO notifications (user_id, kind, title, body, link)
		SELECT id, 'message', $1::text, $2::text, $3::text FROM users
		WHERE deleted_at IS NULL AND ($4::text = '' OR number = $4)
	`, n.Title, n.Body, n.Link, number)
	if err != nil {
		return 0, fmt.Errorf("failed to send notification: %w", err)
	}
	return tag.RowsAffected(), nil
}

// SavePush is an upsert by endpoint: the browser belongs to whoever is logged in now.
func (r *notificationRepo) SavePush(ctx context.Context, userId uint64, s dto.PushSubscriptionReq) error {
	_, err := r.db.Exec(ctx, `
		INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT (endpoint) DO UPDATE
		SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth
	`, userId, s.Endpoint, s.Keys.P256dh, s.Keys.Auth)
	if err != nil {
		return fmt.Errorf("failed to save push subscription: %w", err)
	}
	return nil
}

func (r *notificationRepo) DeletePush(ctx context.Context, userId uint64, endpoint string) error {
	_, err := r.db.Exec(ctx,
		`DELETE FROM push_subscriptions WHERE user_id = $1 AND endpoint = $2`, userId, endpoint)
	if err != nil {
		return fmt.Errorf("failed to delete push subscription: %w", err)
	}
	return nil
}

func (r *notificationRepo) DeletePushByEndpoint(ctx context.Context, endpoint string) error {
	_, err := r.db.Exec(ctx, `DELETE FROM push_subscriptions WHERE endpoint = $1`, endpoint)
	if err != nil {
		return fmt.Errorf("failed to delete expired push subscription: %w", err)
	}
	return nil
}

// Notifications older than 10 minutes are claimed but not pushed, so a late start never floods users.
func (r *notificationRepo) ClaimUnpushed(ctx context.Context, limit int) ([]dto.PendingPush, error) {
	rows, err := r.db.Query(ctx, `
		WITH claimed AS (
			UPDATE notifications SET pushed_at = NOW()
			WHERE id IN (
				SELECT id FROM notifications WHERE pushed_at IS NULL
				ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED
			)
			RETURNING id, user_id, title, body, link, created_at
		)
		SELECT c.id, c.title, c.body, c.link, s.endpoint, s.p256dh, s.auth
		FROM claimed c
		JOIN push_subscriptions s ON s.user_id = c.user_id
		WHERE c.created_at > NOW() - INTERVAL '10 minutes'
	`, limit)
	if err != nil {
		return nil, fmt.Errorf("failed to claim pending pushes: %w", err)
	}
	items, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.PendingPush])
	if err != nil {
		return nil, fmt.Errorf("failed to scan pending pushes: %w", err)
	}
	return items, nil
}