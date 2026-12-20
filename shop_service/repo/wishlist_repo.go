package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
)

var ErrWishlistProductNotFound = errors.New("product not found")

// IWishlistRepo provides data access for users' favorite products.
type IWishlistRepo interface {
	// Add is idempotent: adding an existing product is not an error.
	Add(ctx context.Context, userId, productID uint64) error
	Remove(ctx context.Context, userId, productID uint64) error
	Exists(ctx context.Context, userId, productID uint64) (bool, error)
	List(ctx context.Context, userId uint64, page uint8) (dto.PreviewProductRes, error)
}