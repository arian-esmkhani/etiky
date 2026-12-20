package service

import (
	"context"
	"fiber-app/dto"
	"fiber-app/repo"

	"github.com/gofiber/fiber/v2/log"
)

const (
	lowStockThreshold uint8 = 5
	dashboardListSize uint8 = 10
	topProductsSize   uint8 = 5
)

type dashboardService struct {
	repo repo.IDashboardRepo
}

func NewDashboardService(repo repo.IDashboardRepo) IDashboardService {
	return &dashboardService{repo: repo}
}

func (s *dashboardService) Get(ctx context.Context) (dto.DashboardRes, error) {
	sales, err := s.repo.Sales(ctx)
	if err != nil {
		log.Errorf("Failed to load dashboard sales: %v", err)
		return dto.DashboardRes{}, err
	}

	low, err := s.repo.StockProducts(ctx, lowStockThreshold, dashboardListSize)
	if err != nil {
		log.Errorf("Failed to load dashboard low stock: %v", err)
		return dto.DashboardRes{}, err
	}

	top, err := s.repo.TopProducts(ctx, topProductsSize)
	if err != nil {
		log.Errorf("Failed to load dashboard top products: %v", err)
		return dto.DashboardRes{}, err
	}

	return dto.DashboardRes{SalesSummary: sales, LowStock: low, TopProducts: top}, nil
}