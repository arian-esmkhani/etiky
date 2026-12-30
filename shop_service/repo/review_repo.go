package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
)

var (
	ErrReviewNotAllowed = errors.New("review not allowed")
	ErrReviewNotFound   = errors.New("not found")
)

type IReviewRepo interface {
	ForProduct(ctx context.Context, productID uint64) (dto.ProductReviews, error)
	CanReview(ctx context.Context, userId, productID uint64) (bool, error)
	Create(ctx context.Context, userId, productID uint64, body string) error
	CreateStore(ctx context.Context, adminId, productID uint64, body string) error
	SaveSummary(ctx context.Context, productID uint64, body string) error
	List(ctx context.Context, pending bool, page uint8) (dto.AdminReviewList, error)
	Approve(ctx context.Context, id uint64) error
	Delete(ctx context.Context, id uint64) error
}