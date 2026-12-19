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

func (s *orderService) List(ctx context.Context, status, query string, page uint8) (dto.AdminOrderList, error) {
	return s.repo.List(ctx, status, strings.TrimSpace(query), page)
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