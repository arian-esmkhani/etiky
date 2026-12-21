package service

import (
	"context"
	"fiber-app/dto"
)

type IOrderService interface {
	GetAddress(ctx context.Context, userId uint64) (*dto.Address, error)
	SaveAddress(ctx context.Context, userId uint64, a dto.Address) error
	List(ctx context.Context, f dto.OrderListFilter) (dto.AdminOrderList, error)
	FindByIDs(ctx context.Context, ids []uint64) ([]dto.AdminOrderDetail, error)
	BulkUpdateStatus(ctx context.Context, req dto.BulkStatusReq) (dto.BulkStatusRes, error)
	FindByID(ctx context.Context, id uint64) (*dto.AdminOrderDetail, error)
	UpdateStatus(ctx context.Context, id uint64, req dto.UpdateOrderStatusReq) error
	ListByUser(ctx context.Context, userId uint64, page uint8) (dto.UserOrderList, error)
}