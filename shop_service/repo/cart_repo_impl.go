package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fmt"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type cartRepo struct {
	db *pgxpool.Pool
}

func NewCartRepo(db *pgxpool.Pool) ICartRepo {
	return &cartRepo{db: db}
}

const defaultQuantity uint8 = 1

func (r *cartRepo) Add(ctx context.Context, userId, productID uint64) error {
	return pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		price, err := reserveStock(ctx, tx, productID, uint16(defaultQuantity))
		if err != nil {
			return err
		}

		_, err = tx.Exec(ctx, `
			INSERT INTO carts (user_id, product_id, quantity, price, created_at)
			VALUES ($1, $2, $3, $4, NOW())
			ON CONFLICT (user_id, product_id)
			DO UPDATE SET quantity = carts.quantity + EXCLUDED.quantity, created_at = NOW()
		`, userId, productID, defaultQuantity, price)
		if err != nil {
			return fmt.Errorf("failed to create cart for product %d: %w", productID, err)
		}
		return nil
	})
}

func (r *cartRepo) Update(ctx context.Context, userId, productID uint64, statutes bool) error {
	return pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		if statutes {
			if _, err := reserveStock(ctx, tx, productID, 1); err != nil {
				return err
			}
			tag, err := tx.Exec(ctx, `
				UPDATE carts SET quantity = quantity + 1, created_at = NOW()
				WHERE user_id = $1 AND product_id = $2
			`, userId, productID)
			if err != nil {
				return fmt.Errorf("failed to increase cart item: %w", err)
			}
			if tag.RowsAffected() == 0 {
				return errors.New("cart item not found") // rollback releases the stock
			}
			return nil
		}

		if err := lockProduct(ctx, tx, productID); err != nil {
			return err
		}
		tag, err := tx.Exec(ctx, `
			UPDATE carts SET quantity = quantity - 1, created_at = NOW()
			WHERE user_id = $1 AND product_id = $2 AND quantity > 1
		`, userId, productID)
		if err != nil {
			return fmt.Errorf("failed to decrease cart item: %w", err)
		}
		if tag.RowsAffected() == 0 {
			return nil
		}
		return releaseStock(ctx, tx, productID, 1)
	})
}

func (r *cartRepo) HardDelete(ctx context.Context, userId, productID uint64) error {
	return pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		if err := lockProduct(ctx, tx, productID); err != nil {
			return err
		}

		var qty uint16
		err := tx.QueryRow(ctx,
			`DELETE FROM carts WHERE user_id = $1 AND product_id = $2 RETURNING quantity`,
			userId, productID,
		).Scan(&qty)
		if errors.Is(err, pgx.ErrNoRows) {
			return nil
		}
		if err != nil {
			return fmt.Errorf("failed to delete cart item: %w", err)
		}
		return releaseStock(ctx, tx, productID, qty)
	})
}

func (r *cartRepo) Clear(ctx context.Context, userId uint64) error {
	_, err := r.db.Exec(ctx, `
		WITH removed AS (
			DELETE FROM carts WHERE user_id = $1 RETURNING product_id, quantity
		)
		UPDATE products p SET count = p.count + removed.quantity
		FROM removed WHERE p.id = removed.product_id
	`, userId)
	if err != nil {
		return fmt.Errorf("failed to clear cart: user_id=%d, error=%w", userId, err)
	}
	return nil
}

func (r cartRepo) Get(ctx context.Context, userId uint64) ([]dto.CartDto, error) {
	query := `
		SELECT 
			p.id AS product_id,
			p.name,
			p.image_url,
			c.id,
			c.quantity,
			(c.price  * c.quantity) AS price,
			p.discount,
			(((p.price * (100 - p.discount) / 100)::BIGINT) * c.quantity) AS final_price,
			p.count
		FROM carts c
		JOIN products p ON c.product_id = p.id
		WHERE c.user_id = $1 
	`

	rows, err := r.db.Query(ctx, query, userId)
	if err != nil {
		return nil, fmt.Errorf("failed to query cart products: %v", err)
	}
	defer rows.Close()

	var cart []dto.CartDto
	for rows.Next() {
		var c dto.CartDto
		err := rows.Scan(
			&c.ProductID,
			&c.Name,
			&c.ImgUrl,
			&c.ID,
			&c.Quantity,
			&c.Price,
			&c.Discount,
			&c.FinalPrice,
			&c.Count,
		)
		if err != nil {
			return nil, fmt.Errorf("failed to scan discounted product row: %v", err)
		}
		cart = append(cart, c)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("rows iteration error for discounted products: %v", err)
	}

	return cart, nil
}

func (r *cartRepo) DeleteExpiredCards(ctx context.Context) (int64, error) {
	var deleted int64

	err := pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		// Lock products first (same order as other stock flows) to avoid deadlocks
		_, err := tx.Exec(ctx, `
			SELECT id FROM products
			WHERE id IN (SELECT product_id FROM carts WHERE created_at < NOW() - INTERVAL '3 days')
			ORDER BY id
			FOR UPDATE
		`)
		if err != nil {
			return fmt.Errorf("failed to lock products: %w", err)
		}

		return tx.QueryRow(ctx, `
			WITH removed AS (
				DELETE FROM carts WHERE created_at < NOW() - INTERVAL '3 days'
				RETURNING product_id, quantity
			), restored AS (
				UPDATE products p SET count = p.count + r.total
				FROM (SELECT product_id, SUM(quantity) AS total FROM removed GROUP BY product_id) r
				WHERE p.id = r.product_id
			)
			SELECT COUNT(*) FROM removed
		`).Scan(&deleted)
	})
	if err != nil {
		return 0, fmt.Errorf("failed to delete expired carts: %w", err)
	}

	return deleted, nil
}
func (r *cartRepo) GetProductQuantity(ctx context.Context, userId, productID uint64) (uint16, error) {
    var quantity uint16
    query := `SELECT COALESCE(quantity, 0) FROM carts WHERE user_id = $1 AND product_id = $2`
    err := r.db.QueryRow(ctx, query, userId, productID).Scan(&quantity)
    if err != nil {
        if errors.Is(err, pgx.ErrNoRows) {
            return 0, nil
        }
        return 0, fmt.Errorf("Failed to get product quantity from cart: user_id=%d, product_id=%d, error=%v", userId, productID, err)
    }
    return quantity, nil
}