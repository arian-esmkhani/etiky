package service

import (
	"context"
	"errors"
	"fiber-app/repo"

	"github.com/gofiber/fiber/v2/log"
)

type stockAlertService struct {
	repo repo.IStockAlertRepo
}

func NewStockAlertService(repo repo.IStockAlertRepo) IStockAlertService {
	return &stockAlertService{repo: repo}
}

func (s *stockAlertService) Subscribe(ctx context.Context, userId, productID uint64) error {
	err := s.repo.Subscribe(ctx, userId, productID)
	if err != nil && !errors.Is(err, repo.ErrStockAlertUnavailable) {
		log.Errorf("Failed to create stock alert: user_id=%d, product_id=%d, error=%v", userId, productID, err)
	}
	return err
}

func (s *stockAlertService) Unsubscribe(ctx context.Context, userId, productID uint64) error {
	err := s.repo.Unsubscribe(ctx, userId, productID)
	if err != nil {
		log.Errorf("Failed to delete stock alert: user_id=%d, product_id=%d, error=%v", userId, productID, err)
	}
	return err
}

func (s *stockAlertService) Waiting(ctx context.Context, userId, productID uint64) (bool, error) {
	waiting, err := s.repo.Waiting(ctx, userId, productID)
	if err != nil {
		log.Errorf("Failed to check stock alert: user_id=%d, product_id=%d, error=%v", userId, productID, err)
	}
	return waiting, err
}