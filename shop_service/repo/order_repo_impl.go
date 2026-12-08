package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type orderRepo struct {
	db *pgxpool.Pool
}

func NewOrderRepo(db *pgxpool.Pool) IOrderRepo {
	return &orderRepo{db: db}
}

var (
	ErrEmptyCart    = errors.New("cart is empty")
	ErrOrderNotFound = errors.New("order not found")
	ErrOutOfStock   = errors.New("insufficient stock")
)

func (r *orderRepo) CreateFromCart(ctx context.Context, userId uint64) (*dto.OrderDto, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin tx: %v", err)
	}
	defer tx.Rollback(ctx)

	// Price is always recalculated from products table, never trusted from the client
	rows, err := tx.Query(ctx, `
		SELECT c.product_id, c.quantity,
			(p.price * (100 - p.discount) / 100)::BIGINT AS unit_price
		FROM carts c
		JOIN products p ON p.id = c.product_id
		WHERE c.user_id = $1 AND p.deleted_at IS NULL AND p.count >= c.quantity
	`, userId)
	if err != nil {
		return nil, fmt.Errorf("failed to read cart: %v", err)
	}

	type item struct {
		productID uint64
		quantity  uint16
		unitPrice uint64
	}
	var items []item
	var total uint64
	for rows.Next() {
		var it item
		if err := rows.Scan(&it.productID, &it.quantity, &it.unitPrice); err != nil {
			rows.Close()
			return nil, fmt.Errorf("failed to scan cart item: %v", err)
		}
		total += it.unitPrice * uint64(it.quantity)
		items = append(items, it)
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("cart rows error: %v", err)
	}

	if len(items) == 0 || total == 0 {
		return nil, ErrEmptyCart
	}

	order := &dto.OrderDto{UserID: userId, Amount: total, Status: "pending"}
	err = tx.QueryRow(ctx,
		`INSERT INTO orders (user_id, amount) VALUES ($1, $2) RETURNING id`,
		userId, total,
	).Scan(&order.ID)
	if err != nil {
		return nil, fmt.Errorf("failed to create order: %v", err)
	}

	for _, it := range items {
		_, err := tx.Exec(ctx,
			`INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)`,
			order.ID, it.productID, it.quantity, it.unitPrice,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to create order item: %v", err)
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit order: %v", err)
	}
	return order, nil
}

func (r *orderRepo) SetAuthority(ctx context.Context, orderId uint64, authority string) error {
	_, err := r.db.Exec(ctx, `UPDATE orders SET authority = $1 WHERE id = $2`, authority, orderId)
	if err != nil {
		return fmt.Errorf("failed to set authority: %v", err)
	}
	return nil
}

func (r *orderRepo) FindByAuthority(ctx context.Context, authority string) (*dto.OrderDto, error) {
	var o dto.OrderDto
	err := r.db.QueryRow(ctx,
		`SELECT id, user_id, amount, authority, status FROM orders WHERE authority = $1`,
		authority,
	).Scan(&o.ID, &o.UserID, &o.Amount, &o.Authority, &o.Status)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrOrderNotFound
		}
		return nil, fmt.Errorf("failed to find order: %v", err)
	}
	return &o, nil
}

func (r *orderRepo) MarkPaid(ctx context.Context, orderId uint64, refId int64) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("failed to begin tx: %v", err)
	}
	defer tx.Rollback(ctx)

	// Only pending orders can be paid (idempotent against double callbacks)
	var userId uint64
	err = tx.QueryRow(ctx, `
		UPDATE orders SET status = 'paid', ref_id = $1, paid_at = NOW()
		WHERE id = $2 AND status = 'pending'
		RETURNING user_id
	`, refId, orderId).Scan(&userId)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil // already processed
		}
		return fmt.Errorf("failed to mark order paid: %v", err)
	}

	tag, err := tx.Exec(ctx, `
		UPDATE products p
		SET count = p.count - oi.quantity,
			sales_count = p.sales_count + oi.quantity
		FROM order_items oi
		WHERE oi.order_id = $1 AND p.id = oi.product_id AND p.count >= oi.quantity
	`, orderId)
	if err != nil {
		return fmt.Errorf("failed to update stock: %v", err)
	}

	var itemCount int64
	if err := tx.QueryRow(ctx, `SELECT COUNT(*) FROM order_items WHERE order_id = $1`, orderId).Scan(&itemCount); err != nil {
		return fmt.Errorf("failed to count order items: %v", err)
	}
	if tag.RowsAffected() != itemCount {
		return ErrOutOfStock
	}

	if _, err := tx.Exec(ctx, `DELETE FROM carts WHERE user_id = $1`, userId); err != nil {
		return fmt.Errorf("failed to clear cart: %v", err)
	}

	return tx.Commit(ctx)
}

func (r *orderRepo) MarkFailed(ctx context.Context, orderId uint64) error {
	_, err := r.db.Exec(ctx,
		`UPDATE orders SET status = 'failed' WHERE id = $1 AND status = 'pending'`, orderId)
	if err != nil {
		return fmt.Errorf("failed to mark order failed: %v", err)
	}
	return nil
}