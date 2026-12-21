package service

import (
	"context"
	"fiber-app/dto"
	"fiber-app/repo"
	"strings"
)

// Each status is reachable only from the previous one
var previousStatus = map[string]string{
	"preparing": "paid",
	"shipped":   "preparing",
	"delivered": "shipped",
}

type orderService struct {
	repo repo.IOrderManageRepo
}

func NewOrderService(repo repo.IOrderManageRepo) IOrderService {
	return &orderService{repo: repo}
}

func (s *orderService) GetAddress(ctx context.Context, userId uint64) (*dto.Address, error) {
	return s.repo.GetAddress(ctx, userId)
}

func (s *orderService) SaveAddress(ctx context.Context, userId uint64, a dto.Address) error {
	return s.repo.SaveAddress(ctx, userId, a)
}

func (s *orderService) List(ctx context.Context, f dto.OrderListFilter) (dto.AdminOrderList, error) {
	f.Query = strings.TrimSpace(f.Query)
	return s.repo.List(ctx, f)
}

func (s *orderService) FindByIDs(ctx context.Context, ids []uint64) ([]dto.AdminOrderDetail, error) {
	return s.repo.FindByIDs(ctx, ids)
}

// Shipping needs a tracking code per order, so only "preparing" can be applied in bulk.
func (s *orderService) BulkUpdateStatus(ctx context.Context, req dto.BulkStatusReq) (dto.BulkStatusRes, error) {
	if req.Status != "preparing" {
		return dto.BulkStatusRes{}, repo.ErrInvalidTransition
	}
	updated, err := s.repo.BulkUpdateStatus(ctx, req.IDs, previousStatus[req.Status], req.Status)
	if err != nil {
		return dto.BulkStatusRes{}, err
	}
	return dto.BulkStatusRes{Updated: updated, Skipped: int64(len(req.IDs)) - updated}, nil
}

func (s *orderService) FindByID(ctx context.Context, id uint64) (*dto.AdminOrderDetail, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *orderService) UpdateStatus(ctx context.Context, id uint64, req dto.UpdateOrderStatusReq) error {
	from, ok := previousStatus[req.Status]
	if !ok {
		return repo.ErrInvalidTransition
	}
	return s.repo.UpdateStatus(ctx, id, from, req.Status, strings.TrimSpace(req.TrackingCode))
}

func (s *orderService) ListByUser(ctx context.Context, userId uint64, page uint8) (dto.UserOrderList, error) {
	return s.repo.ListByUser(ctx, userId, page)
}