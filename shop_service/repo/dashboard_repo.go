package repo

import (
	"context"
	"fiber-app/dto"
)

// IDashboardRepo provides aggregated numbers for the admin dashboard.
type IDashboardRepo interface {
	Sales(ctx context.Context) (dto.SalesSummary, error)
	StockProducts(ctx context.Context, threshold, limit uint8) ([]dto.StockProduct, error)
	TopProducts(ctx context.Context, limit uint8) ([]dto.TopProduct, error)
}