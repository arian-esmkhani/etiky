package service

import (
	"context"
	"fiber-app/dto"
)

type IOrderService interface {
	GetAddress(ctx context.Context, userId uint64) (*dto.Address, error)
	SaveAddress(ctx context.Context, userId uint64, a dto.Address) error
	List(ctx context.Context, status, query string, page uint8) (dto.AdminOrderList, error)
	FindByID(ctx context.Context, id uint64) (*dto.AdminOrderDetail, error)
	UpdateStatus(ctx context.Context, id uint64, req dto.UpdateOrderStatusReq) error
	ListByUser(ctx context.Context, userId uint64, page uint8) (dto.UserOrderList, error)
}