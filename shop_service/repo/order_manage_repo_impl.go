package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const orderPageSize = 15

type orderManageRepo struct {
	db *pgxpool.Pool
}

func NewOrderManageRepo(db *pgxpool.Pool) IOrderManageRepo {
	return &orderManageRepo{db: db}
}

func (r *orderManageRepo) GetAddress(ctx context.Context, userId uint64) (*dto.Address, error) {
	var a dto.Address
	err := r.db.QueryRow(ctx, `SELECT data FROM user_addresses WHERE user_id = $1`, userId).Scan(&a)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, fmt.Errorf("failed to get address: %w", err)
	}
	return &a, nil
}

func (r *orderManageRepo) SaveAddress(ctx context.Context, userId uint64, a dto.Address) error {
	_, err := r.db.Exec(ctx, `
		INSERT INTO user_addresses (user_id, data) VALUES ($1, $2)
		ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
	`, userId, a)
	if err != nil {
		return fmt.Errorf("failed to save address: %w", err)
	}
	return nil
}

func (r *orderManageRepo) List(ctx context.Context, status, query string, page uint8) (dto.AdminOrderList, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, amount, status::text, shipping->>'receiver_name', shipping->>'phone',
			shipping->>'city', created_at
		FROM orders
		WHERE ($1 = '' OR status::text = $1)
			AND ($2 = '' OR id::text = $2 OR shipping->>'phone' = $2
				OR shipping->>'receiver_name' ILIKE '%' || $2 || '%')
		ORDER BY created_at DESC
		LIMIT $3 OFFSET $4
	`, status, query, orderPageSize+1, int(page)*orderPageSize)
	if err != nil {
		return dto.AdminOrderList{}, fmt.Errorf("failed to list orders: %w", err)
	}

	orders, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.AdminOrderSummary])
	if err != nil {
		return dto.AdminOrderList{}, fmt.Errorf("failed to scan orders: %w", err)
	}

	hasNext := len(orders) > orderPageSize
	if hasNext {
		orders = orders[:orderPageSize]
	}
	return dto.AdminOrderList{Orders: orders, HasNext: hasNext}, nil
}

func (r *orderManageRepo) FindByID(ctx context.Context, id uint64) (*dto.AdminOrderDetail, error) {
	var o dto.AdminOrderDetail
	err := r.db.QueryRow(ctx, `
		SELECT id, user_id, amount, status::text, ref_id, tracking_code, created_at, paid_at, shipping
		FROM orders WHERE id = $1
	`, id).Scan(&o.ID, &o.UserID, &o.Amount, &o.Status, &o.RefID, &o.TrackingCode,
		&o.CreatedAt, &o.PaidAt, &o.Shipping)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrOrderNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("failed to find order: %w", err)
	}

	rows, err := r.db.Query(ctx, `
		SELECT product_id, product_name, quantity, original_price, discount, unit_price,
			stock_at_sale, sales_at_sale
		FROM order_items WHERE order_id = $1 ORDER BY id
	`, id)
	if err != nil {
		return nil, fmt.Errorf("failed to query order items: %w", err)
	}
	o.Items, err = pgx.CollectRows(rows, pgx.RowToStructByPos[dto.AdminOrderItem])
	if err != nil {
		return nil, fmt.Errorf("failed to scan order items: %w", err)
	}
	return &o, nil
}

func (r *orderManageRepo) UpdateStatus(ctx context.Context, id uint64, from, to, trackingCode string) error {
	tag, err := r.db.Exec(ctx, `
		UPDATE orders SET
			status = $3::text::order_status,
			tracking_code = CASE WHEN $3::text = 'shipped' THEN $4 ELSE tracking_code END,
			shipped_at = CASE WHEN $3::text = 'shipped' THEN NOW() ELSE shipped_at END,
			delivered_at = CASE WHEN $3::text = 'delivered' THEN NOW() ELSE delivered_at END
		WHERE id = $1 AND status = $2::text::order_status
	`, id, from, to, trackingCode)
	if err != nil {
		return fmt.Errorf("failed to update order status: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrInvalidTransition
	}
	return nil
}

// ListByUser returns the user's orders (pending ones are hidden), newest first.
func (r *orderManageRepo) ListByUser(ctx context.Context, userId uint64, page uint8) (dto.UserOrderList, error) {
	rows, err := r.db.Query(ctx, `
		SELECT o.id, o.amount, o.status::text, o.tracking_code, o.created_at,
			COALESCE((
				SELECT jsonb_agg(jsonb_build_object('name', i.product_name, 'quantity', i.quantity) ORDER BY i.id)
				FROM order_items i WHERE i.order_id = o.id
			), '[]'::jsonb)
		FROM orders o
		WHERE o.user_id = $1 AND o.status <> 'pending'
		ORDER BY o.created_at DESC
		LIMIT $2 OFFSET $3
	`, userId, orderPageSize+1, int(page)*orderPageSize)
	if err != nil {
		return dto.UserOrderList{}, fmt.Errorf("failed to list user orders: %w", err)
	}

	orders, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.UserOrder])
	if err != nil {
		return dto.UserOrderList{}, fmt.Errorf("failed to scan user orders: %w", err)
	}

	hasNext := len(orders) > orderPageSize
	if hasNext {
		orders = orders[:orderPageSize]
	}
	return dto.UserOrderList{Orders: orders, HasNext: hasNext}, nil
}