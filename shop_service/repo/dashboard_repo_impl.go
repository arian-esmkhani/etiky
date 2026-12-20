package repo

import (
	"context"
	"fiber-app/dto"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type dashboardRepo struct {
	db *pgxpool.Pool
}

func NewDashboardRepo(db *pgxpool.Pool) IDashboardRepo {
	return &dashboardRepo{db: db}
}

func (r *dashboardRepo) Sales(ctx context.Context) (dto.SalesSummary, error) {
	var s dto.SalesSummary
	err := r.db.QueryRow(ctx, `
		SELECT
			COUNT(*) FILTER (WHERE status = 'paid'),
			COUNT(*) FILTER (WHERE status = 'preparing'),
			COALESCE(SUM(amount) FILTER (WHERE paid_at >= date_trunc('day', NOW())), 0)::BIGINT,
			COUNT(*) FILTER (WHERE paid_at >= date_trunc('day', NOW())),
			COALESCE(SUM(amount) FILTER (WHERE paid_at >= NOW() - INTERVAL '7 days'), 0)::BIGINT,
			COUNT(*) FILTER (WHERE paid_at >= NOW() - INTERVAL '7 days')
		FROM orders
		WHERE status IN ('paid', 'preparing', 'shipped', 'delivered')
	`).Scan(&s.AwaitingOrders, &s.PreparingOrders, &s.TodayAmount, &s.TodayOrders,
		&s.WeekAmount, &s.WeekOrders)
	if err != nil {
		return s, fmt.Errorf("failed to read sales summary: %w", err)
	}
	return s, nil
}

// StockProducts returns active products with stock at or below threshold, lowest first.
func (r *dashboardRepo) StockProducts(ctx context.Context, threshold, limit uint8) ([]dto.StockProduct, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, name, COALESCE(count, 0)
		FROM products
		WHERE deleted_at IS NULL AND COALESCE(count, 0) <= $1
		ORDER BY count ASC, id DESC
		LIMIT $2
	`, int(threshold), int(limit))
	if err != nil {
		return nil, fmt.Errorf("failed to query low stock products: %w", err)
	}
	products, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.StockProduct])
	if err != nil {
		return nil, fmt.Errorf("failed to scan low stock products: %w", err)
	}
	return products, nil
}

func (r *dashboardRepo) TopProducts(ctx context.Context, limit uint8) ([]dto.TopProduct, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, name, COALESCE(sales_count, 0)
		FROM products
		WHERE deleted_at IS NULL
		ORDER BY sales_count DESC, id DESC
		LIMIT $1
	`, int(limit))
	if err != nil {
		return nil, fmt.Errorf("failed to query top products: %w", err)
	}
	products, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.TopProduct])
	if err != nil {
		return nil, fmt.Errorf("failed to scan top products: %w", err)
	}
	return products, nil
}