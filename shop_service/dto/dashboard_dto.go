package dto

// Field order must match the SELECT in dashboardRepo.StockProducts
type StockProduct struct {
	ID    uint64 `json:"id"`
	Name  string `json:"name"`
	Count uint16 `json:"count"`
}

// Field order must match the SELECT in dashboardRepo.TopProducts
type TopProduct struct {
	ID         uint64 `json:"id"`
	Name       string `json:"name"`
	SalesCount uint64 `json:"sales_count"`
}

// Sales figures count paid orders only (paid, preparing, shipped, delivered)
type SalesSummary struct {
	AwaitingOrders  uint64 `json:"awaiting_orders"`  // paid, not yet prepared
	PreparingOrders uint64 `json:"preparing_orders"`
	TodayAmount     uint64 `json:"today_amount"`
	TodayOrders     uint64 `json:"today_orders"`
	WeekAmount      uint64 `json:"week_amount"` // last 7 days
	WeekOrders      uint64 `json:"week_orders"`
}

type DashboardRes struct {
	SalesSummary
	LowStock    []StockProduct `json:"low_stock"`
	TopProducts []TopProduct   `json:"top_products"`
}