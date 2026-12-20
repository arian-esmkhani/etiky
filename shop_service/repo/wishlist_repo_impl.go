package repo

import (
	"context"
	"fiber-app/dto"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const wishlistPageSize = 10

type wishlistRepo struct {
	db *pgxpool.Pool
}

func NewWishlistRepo(db *pgxpool.Pool) IWishlistRepo {
	return &wishlistRepo{db: db}
}

func (r *wishlistRepo) Add(ctx context.Context, userId, productID uint64) error {
	tag, err := r.db.Exec(ctx, `
		INSERT INTO wishlists (user_id, product_id)
		SELECT $1, id FROM products WHERE id = $2 AND deleted_at IS NULL
		ON CONFLICT DO NOTHING
	`, userId, productID)
	if err != nil {
		return fmt.Errorf("failed to add to wishlist: %w", err)
	}
	if tag.RowsAffected() > 0 {
		return nil
	}

	// Nothing inserted: either already in the wishlist or the product does not exist
	exists, err := r.Exists(ctx, userId, productID)
	if err != nil {
		return err
	}
	if !exists {
		return ErrWishlistProductNotFound
	}
	return nil
}

func (r *wishlistRepo) Remove(ctx context.Context, userId, productID uint64) error {
	_, err := r.db.Exec(ctx,
		`DELETE FROM wishlists WHERE user_id = $1 AND product_id = $2`, userId, productID)
	if err != nil {
		return fmt.Errorf("failed to remove from wishlist: %w", err)
	}
	return nil
}

func (r *wishlistRepo) Exists(ctx context.Context, userId, productID uint64) (bool, error) {
	var exists bool
	err := r.db.QueryRow(ctx,
		`SELECT EXISTS(SELECT 1 FROM wishlists WHERE user_id = $1 AND product_id = $2)`,
		userId, productID).Scan(&exists)
	if err != nil {
		return false, fmt.Errorf("failed to check wishlist: %w", err)
	}
	return exists, nil
}

func (r *wishlistRepo) List(ctx context.Context, userId uint64, page uint8) (dto.PreviewProductRes, error) {
	rows, err := r.db.Query(ctx, `
		SELECT p.id, p.name, p.image_url, p.price, p.discount,
			(p.price * (100 - p.discount) / 100)::BIGINT
		FROM wishlists w
		JOIN products p ON p.id = w.product_id
		WHERE w.user_id = $1 AND p.deleted_at IS NULL
		ORDER BY w.created_at DESC
		LIMIT $2 OFFSET $3
	`, userId, wishlistPageSize+1, int(page)*wishlistPageSize)
	if err != nil {
		return dto.PreviewProductRes{}, fmt.Errorf("failed to list wishlist: %w", err)
	}

	products, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.PreviewProductDto])
	if err != nil {
		return dto.PreviewProductRes{}, fmt.Errorf("failed to scan wishlist: %w", err)
	}

	hasNext := len(products) > wishlistPageSize
	if hasNext {
		products = products[:wishlistPageSize]
	}
	return dto.PreviewProductRes{Products: products, HasNext: hasNext}, nil
}