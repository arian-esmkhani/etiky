package service

import (
	"context"
	"fiber-app/dto"
)

// IDashboardService builds the admin dashboard overview.
type IDashboardService interface {
	Get(ctx context.Context) (dto.DashboardRes, error)
}