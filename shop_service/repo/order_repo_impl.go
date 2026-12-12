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
	order := &dto.OrderDto{UserID: userId, Status: "pending"}

	err := pgx.BeginTxFunc(ctx, r.db, pgx.TxOptions{IsoLevel: pgx.RepeatableRead}, func(tx pgx.Tx) error {
		var shipping dto.Address
		err := tx.QueryRow(ctx, `SELECT data FROM user_addresses WHERE user_id = $1`, userId).Scan(&shipping)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNoAddress
		}
		if err != nil {
			return fmt.Errorf("failed to read address: %w", err)
		}

		// Price is always recalculated from products table, never trusted from the client
		err = tx.QueryRow(ctx, `
			INSERT INTO orders (user_id, amount, shipping)
			SELECT $1::bigint, SUM((p.price * (100 - p.discount) / 100)::BIGINT * c.quantity), $2::jsonb
			FROM carts c JOIN products p ON p.id = c.product_id
			WHERE c.user_id = $1 AND p.deleted_at IS NULL
			HAVING SUM((p.price * (100 - p.discount) / 100)::BIGINT * c.quantity) > 0
			RETURNING id, amount
		`, userId, shipping).Scan(&order.ID, &order.Amount)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrEmptyCart
		}
		if err != nil {
			return fmt.Errorf("failed to create order: %w", err)
		}

		_, err = tx.Exec(ctx, `
			INSERT INTO order_items (order_id, product_id, product_name, quantity,
				original_price, discount, unit_price)
			SELECT $1::bigint, p.id, p.name, c.quantity, p.price, p.discount,
				(p.price * (100 - p.discount) / 100)::BIGINT
			FROM carts c JOIN products p ON p.id = c.product_id
			WHERE c.user_id = $2 AND p.deleted_at IS NULL
		`, order.ID, userId)
		if err != nil {
			return fmt.Errorf("failed to create order items: %w", err)
		}
		return nil
	})
	if err != nil {
		return nil, err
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
	return pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		// Only pending orders can be paid (idempotent against double callbacks)
		var userId uint64
		err := tx.QueryRow(ctx, `
			UPDATE orders SET status = 'paid', ref_id = $1, paid_at = NOW()
			WHERE id = $2 AND status = 'pending'
			RETURNING user_id
		`, refId, orderId).Scan(&userId)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil // already processed
		}
		if err != nil {
			return fmt.Errorf("failed to mark order paid: %w", err)
		}

		items, err := orderItems(ctx, tx, orderId)
		if err != nil {
			return err
		}
		for _, it := range items {
			if err := snapshotItem(ctx, tx, orderId, it.ProductID); err != nil {
				return err
			}
			if err := consumeReservation(ctx, tx, userId, it); err != nil {
				return err
			}
		}
		return nil
	})
}

type paidItem struct {
	ProductID uint64
	Quantity  uint16
}

func orderItems(ctx context.Context, tx pgx.Tx, orderId uint64) ([]paidItem, error) {
	rows, err := tx.Query(ctx,
		`SELECT product_id, quantity FROM order_items WHERE order_id = $1 ORDER BY product_id`, orderId)
	if err != nil {
		return nil, fmt.Errorf("failed to read order items: %w", err)
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[paidItem])
}

// consumeReservation turns reserved cart quantity into a sale.
// If the reservation shrank during payment, the shortage is taken from free stock.
func consumeReservation(ctx context.Context, tx pgx.Tx, userId uint64, it paidItem) error {
	if err := lockProduct(ctx, tx, it.ProductID); err != nil {
		return err
	}

	var reserved uint16
	err := tx.QueryRow(ctx,
		`SELECT quantity FROM carts WHERE user_id = $1 AND product_id = $2 FOR UPDATE`,
		userId, it.ProductID,
	).Scan(&reserved)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return fmt.Errorf("failed to read reservation: %w", err)
	}

	used := min(reserved, it.Quantity)
	tag, err := tx.Exec(ctx, `
		UPDATE products SET count = count - $1, sales_count = sales_count + $2
		WHERE id = $3 AND count >= $1
	`, it.Quantity-used, it.Quantity, it.ProductID)
	if err != nil {
		return fmt.Errorf("failed to update stock: %w", err)
	}
	if tag.RowsAffected() == 0 {
		return ErrOutOfStock
	}

	if reserved > used {
		_, err = tx.Exec(ctx,
			`UPDATE carts SET quantity = quantity - $3 WHERE user_id = $1 AND product_id = $2`,
			userId, it.ProductID, used)
	} else {
		_, err = tx.Exec(ctx,
			`DELETE FROM carts WHERE user_id = $1 AND product_id = $2`, userId, it.ProductID)
	}
	if err != nil {
		return fmt.Errorf("failed to consume reservation: %w", err)
	}
	return nil
}

func (r *orderRepo) MarkFailed(ctx context.Context, orderId uint64) error {
	_, err := r.db.Exec(ctx,
		`UPDATE orders SET status = 'failed' WHERE id = $1 AND status = 'pending'`, orderId)
	if err != nil {
		return fmt.Errorf("failed to mark order failed: %v", err)
	}
	return nil
}

// snapshotItem stores physical stock (free + reserved) and sales count before this sale.
func snapshotItem(ctx context.Context, tx pgx.Tx, orderId, productID uint64) error {
	if err := lockProduct(ctx, tx, productID); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `
		UPDATE order_items oi
		SET stock_at_sale = p.count + COALESCE((SELECT SUM(quantity) FROM carts WHERE product_id = p.id), 0),
			sales_at_sale = p.sales_count
		FROM products p
		WHERE oi.order_id = $1 AND oi.product_id = $2 AND p.id = oi.product_id
	`, orderId, productID)
	if err != nil {
		return fmt.Errorf("failed to snapshot order item: %w", err)
	}
	return nil
}