package repo

import "context"

type IOTPRepo interface {
	// Reserve returns retryAfter > 0 while the previous code is still active.
	Reserve(ctx context.Context, number, purpose, hash string) (retryAfter int, err error)
	Consume(ctx context.Context, number, purpose, hash string) (bool, error)
	Delete(ctx context.Context, number, purpose string) error
}