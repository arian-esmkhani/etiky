package service

import "context"

// IStockAlertService handles "notify me when back in stock" requests.
type IStockAlertService interface {
	Subscribe(ctx context.Context, userId, productID uint64) error
	Unsubscribe(ctx context.Context, userId, productID uint64) error
	Waiting(ctx context.Context, userId, productID uint64) (bool, error)
}