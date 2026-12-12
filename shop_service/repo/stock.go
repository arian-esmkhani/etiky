package repo

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
)

// lockProduct locks the product row first, so every stock flow uses the same lock order.
func lockProduct(ctx context.Context, tx pgx.Tx, productID uint64) error {
	if _, err := tx.Exec(ctx, `SELECT 1 FROM products WHERE id = $1 FOR UPDATE`, productID); err != nil {
		return fmt.Errorf("failed to lock product %d: %w", productID, err)
	}
	return nil
}

// reserveStock atomically takes stock and returns the product price.
func reserveStock(ctx context.Context, tx pgx.Tx, productID uint64, qty uint16) (uint32, error) {
	var price uint32
	err := tx.QueryRow(ctx, `
		UPDATE products SET count = count - $2
		WHERE id = $1 AND deleted_at IS NULL AND count >= $2
		RETURNING price
	`, productID, qty).Scan(&price)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrOutOfStock
	}
	if err != nil {
		return 0, fmt.Errorf("failed to reserve product %d: %w", productID, err)
	}
	return price, nil
}

func releaseStock(ctx context.Context, tx pgx.Tx, productID uint64, qty uint16) error {
	if _, err := tx.Exec(ctx, `UPDATE products SET count = count + $2 WHERE id = $1`, productID, qty); err != nil {
		return fmt.Errorf("failed to release product %d: %w", productID, err)
	}
	return nil
}