package repo

import (
	"context"
	"errors"
)

// Product does not exist, is deleted, or is already in stock
var ErrStockAlertUnavailable = errors.New("stock alert not available")

// IStockAlertRepo provides data access for "notify me when back in stock" requests.
type IStockAlertRepo interface {
	// Subscribe is idempotent and re-arms an alert that was already notified.
	Subscribe(ctx context.Context, userId, productID uint64) error
	Unsubscribe(ctx context.Context, userId, productID uint64) error
	Waiting(ctx context.Context, userId, productID uint64) (bool, error)
}