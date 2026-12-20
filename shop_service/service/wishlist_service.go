package service

import (
	"context"
	"fiber-app/dto"
)

// IWishlistService handles users' favorite products.
type IWishlistService interface {
	Add(ctx context.Context, userId, productID uint64) error
	Remove(ctx context.Context, userId, productID uint64) error
	Exists(ctx context.Context, userId, productID uint64) (bool, error)
	List(ctx context.Context, userId uint64, page uint8) (dto.PreviewProductRes, error)
}