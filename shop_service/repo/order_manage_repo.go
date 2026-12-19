package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
)

var (
	ErrNoAddress         = errors.New("shipping address is required")
	ErrInvalidTransition = errors.New("invalid status transition")
)

// IOrderManageRepo provides address storage and admin order management.
type IOrderManageRepo interface {
	GetAddress(ctx context.Context, userId uint64) (*dto.Address, error)
	SaveAddress(ctx context.Context, userId uint64, a dto.Address) error
	List(ctx context.Context, status, query string, page uint8) (dto.AdminOrderList, error)
	FindByID(ctx context.Context, id uint64) (*dto.AdminOrderDetail, error)
	UpdateStatus(ctx context.Context, id uint64, from, to, trackingCode string) error
	ListByUser(ctx context.Context, userId uint64, page uint8) (dto.UserOrderList, error)
}