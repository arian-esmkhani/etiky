package repo

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

type stockAlertRepo struct {
	db *pgxpool.Pool
}

func NewStockAlertRepo(db *pgxpool.Pool) IStockAlertRepo {
	return &stockAlertRepo{db: db}
}

func (r *stockAlertRepo) Subscribe(ctx context.Context, userId, productID uint64) error {
	tag, err := r.db.Exec(ctx, `
		INSERT INTO stock_alerts (user_id, product_id)
		SELECT $1::bigint, id FROM products
		WHERE id = $2 AND deleted_at IS NULL AND COALESCE(count, 0) = 0
		ON CONFLICT (user_id, product_id) DO UPDATE SET notified_at = NULL, created_at = NOW()
	`, userId, productID)
	if err != nil {
		return fmt.Errorf("failed to create stock alert: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrStockAlertUnavailable
	}
	return nil
}

func (r *stockAlertRepo) Unsubscribe(ctx context.Context, userId, productID uint64) error {
	_, err := r.db.Exec(ctx,
		`DELETE FROM stock_alerts WHERE user_id = $1 AND product_id = $2`, userId, productID)
	if err != nil {
		return fmt.Errorf("failed to delete stock alert: %w", err)
	}
	return nil
}

func (r *stockAlertRepo) Waiting(ctx context.Context, userId, productID uint64) (bool, error) {
	var waiting bool
	err := r.db.QueryRow(ctx, `
		SELECT EXISTS(SELECT 1 FROM stock_alerts
			WHERE user_id = $1 AND product_id = $2 AND notified_at IS NULL)
	`, userId, productID).Scan(&waiting)
	if err != nil {
		return false, fmt.Errorf("failed to check stock alert: %w", err)
	}
	return waiting, nil
}