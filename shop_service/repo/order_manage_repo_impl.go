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

// Shared by the list and the counters, so tab numbers always match the visible rows.
// $1 = search text, $2 = from date, $3 = to date ("" = no limit)
const orderFilterSQL = `
	($1::text = '' OR id::text = $1 OR shipping->>'phone' = $1
		OR shipping->>'receiver_name' ILIKE '%' || $1 || '%')
	AND ($2::text = '' OR created_at >= $2::text::date)
	AND ($3::text = '' OR created_at < $3::text::date + 1)`

func (r *orderManageRepo) List(ctx context.Context, f dto.OrderListFilter) (dto.AdminOrderList, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, amount, status::text, shipping->>'receiver_name', shipping->>'phone',
			shipping->>'city', created_at
		FROM orders
		WHERE `+orderFilterSQL+` AND ($4::text = '' OR status::text = $4)
		ORDER BY created_at DESC
		LIMIT $5 OFFSET $6
	`, f.Query, f.From, f.To, f.Status, orderPageSize+1, int(f.Page)*orderPageSize)
	if err != nil {
		return dto.AdminOrderList{}, fmt.Errorf("failed to list orders: %w", err)
	}

	orders, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.AdminOrderSummary])
	if err != nil {
		return dto.AdminOrderList{}, fmt.Errorf("failed to scan orders: %w", err)
	}

	counts, err := r.countByStatus(ctx, f)
	if err != nil {
		return dto.AdminOrderList{}, err
	}

	hasNext := len(orders) > orderPageSize
	if hasNext {
		orders = orders[:orderPageSize]
	}
	return dto.AdminOrderList{Orders: orders, HasNext: hasNext, Counts: counts}, nil
}

func (r *orderManageRepo) countByStatus(ctx context.Context, f dto.OrderListFilter) (map[string]uint64, error) {
	rows, err := r.db.Query(ctx,
		`SELECT status::text, COUNT(*) FROM orders WHERE `+orderFilterSQL+` GROUP BY status`,
		f.Query, f.From, f.To)
	if err != nil {
		return nil, fmt.Errorf("failed to count orders: %w", err)
	}
	defer rows.Close()

	counts := make(map[string]uint64)
	for rows.Next() {
		var status string
		var n uint64
		if err := rows.Scan(&status, &n); err != nil {
			return nil, fmt.Errorf("failed to scan order counts: %w", err)
		}
		counts[status] = n
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("order counts rows error: %w", err)
	}
	return counts, nil
}

func toInt64s(ids []uint64) []int64 {
	out := make([]int64, len(ids))
	for i, id := range ids {
		out[i] = int64(id)
	}
	return out
}

// FindByIDs loads several orders with their items in two queries (used for printing).
func (r *orderManageRepo) FindByIDs(ctx context.Context, ids []uint64) ([]dto.AdminOrderDetail, error) {
	args := toInt64s(ids)

	rows, err := r.db.Query(ctx, `
		SELECT id, user_id, amount, status::text, ref_id, tracking_code, created_at, paid_at, shipping
		FROM orders WHERE id = ANY($1) ORDER BY id
	`, args)
	if err != nil {
		return nil, fmt.Errorf("failed to query orders: %w", err)
	}
	orders, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (dto.AdminOrderDetail, error) {
		var o dto.AdminOrderDetail
		err := row.Scan(&o.ID, &o.UserID, &o.Amount, &o.Status, &o.RefID, &o.TrackingCode,
			&o.CreatedAt, &o.PaidAt, &o.Shipping)
		return o, err
	})
	if err != nil {
		return nil, fmt.Errorf("failed to scan orders: %w", err)
	}

	itemRows, err := r.db.Query(ctx, `
		SELECT order_id, product_id, product_name, quantity, original_price, discount, unit_price,
			stock_at_sale, sales_at_sale
		FROM order_items WHERE order_id = ANY($1) ORDER BY id
	`, args)
	if err != nil {
		return nil, fmt.Errorf("failed to query order items: %w", err)
	}
	defer itemRows.Close()

	index := make(map[uint64]int, len(orders))
	for i := range orders {
		index[orders[i].ID] = i
		orders[i].Items = []dto.AdminOrderItem{}
	}
	for itemRows.Next() {
		var orderID uint64
		var it dto.AdminOrderItem
		if err := itemRows.Scan(&orderID, &it.ProductID, &it.Name, &it.Quantity, &it.OriginalPrice,
			&it.Discount, &it.UnitPrice, &it.StockAtSale, &it.SalesAtSale); err != nil {
			return nil, fmt.Errorf("failed to scan order item: %w", err)
		}
		if i, ok := index[orderID]; ok {
			orders[i].Items = append(orders[i].Items, it)
		}
	}
	if err := itemRows.Err(); err != nil {
		return nil, fmt.Errorf("order items rows error: %w", err)
	}
	return orders, nil
}

// BulkUpdateStatus moves only orders currently in `from`; the rest are left untouched.
func (r *orderManageRepo) BulkUpdateStatus(ctx context.Context, ids []uint64, from, to string) (int64, error) {
	tag, err := r.db.Exec(ctx, `
		UPDATE orders SET status = $3::text::order_status
		WHERE id = ANY($1) AND status = $2::text::order_status
	`, toInt64s(ids), from, to)
	if err != nil {
		return 0, fmt.Errorf("failed to bulk update order status: %w", err)
	}
	return tag.RowsAffected(), nil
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