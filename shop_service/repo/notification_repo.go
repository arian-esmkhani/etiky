package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
)

var ErrNotificationUserNotFound = errors.New("user not found")

// INotificationRepo provides data access for notifications and browser push subscriptions.
type INotificationRepo interface {
	List(ctx context.Context, userId uint64, page uint8) (dto.NotificationList, error)
	UnreadCount(ctx context.Context, userId uint64) (uint64, error)
	MarkRead(ctx context.Context, userId, id uint64) error
	MarkAllRead(ctx context.Context, userId uint64) error
	// Send inserts one notification per recipient; number "" means every active user.
	Send(ctx context.Context, n dto.NotificationSendReq, number string) (int64, error)
	SavePush(ctx context.Context, userId uint64, s dto.PushSubscriptionReq) error
	DeletePush(ctx context.Context, userId uint64, endpoint string) error
	DeletePushByEndpoint(ctx context.Context, endpoint string) error
	// ClaimUnpushed marks pending notifications as handled and returns one row per browser subscription.
	ClaimUnpushed(ctx context.Context, limit int) ([]dto.PendingPush, error)
}