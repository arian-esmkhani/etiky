package repo

import (
	"context"
	"fiber-app/dto"
)

// IOrderRepo provides data access for orders and payments.
type IOrderRepo interface {
	// CreateFromCart snapshots the user's cart into a pending order and returns it.
	CreateFromCart(ctx context.Context, userId uint64) (*dto.OrderDto, error)
	SetAuthority(ctx context.Context, orderId uint64, authority string) error
	FindByAuthority(ctx context.Context, authority string) (*dto.OrderDto, error)
	// MarkPaid atomically sets the order paid, decreases stock, increases sales and clears the cart.
	MarkPaid(ctx context.Context, orderId uint64, refId int64) error
	MarkFailed(ctx context.Context, orderId uint64) error
}