package dto

import "time"

type Address struct {
	Province     string `json:"province"`
	City         string `json:"city"`
	Address      string `json:"address"`
	PostalCode   string `json:"postal_code"`
	Plate        string `json:"plate"`
	Unit         string `json:"unit"`
	Title        string `json:"title"`
	ReceiverName string `json:"receiver_name"`
	Phone        string `json:"phone"`
}

type AdminOrderSummary struct {
	ID           uint64    `json:"id"`
	Amount       uint64    `json:"amount"`
	Status       string    `json:"status"`
	ReceiverName string    `json:"receiver_name"`
	Phone        string    `json:"phone"`
	City         string    `json:"city"`
	CreatedAt    time.Time `json:"created_at"`
}

type AdminOrderItem struct {
	ProductID     uint64 `json:"product_id"`
	Name          string `json:"name"`
	Quantity      uint16 `json:"quantity"`
	OriginalPrice uint64 `json:"original_price"`
	Discount      uint8  `json:"discount"`
	UnitPrice     uint64 `json:"unit_price"`
	StockAtSale   *int64 `json:"stock_at_sale"`
	SalesAtSale   *int64 `json:"sales_at_sale"`
}

type AdminOrderDetail struct {
	ID           uint64           `json:"id"`
	UserID       uint64           `json:"user_id"`
	Amount       uint64           `json:"amount"`
	Status       string           `json:"status"`
	RefID        *int64           `json:"ref_id"`
	TrackingCode string           `json:"tracking_code"`
	CreatedAt    time.Time        `json:"created_at"`
	PaidAt       *time.Time       `json:"paid_at"`
	Shipping     Address          `json:"shipping"`
	Items        []AdminOrderItem `json:"items"`
}

type AdminOrderList struct {
	Orders  []AdminOrderSummary `json:"orders"`
	HasNext bool                `json:"has_next"`
	Counts  map[string]uint64   `json:"counts"` // per status, ignores the status filter
}

type UpdateOrderStatusReq struct {
	Status       string `json:"status"`
	TrackingCode string `json:"tracking_code"`
}

type UserOrderItem struct {
	Name     string `json:"name"`
	Quantity uint16 `json:"quantity"`
}

type UserOrder struct {
	ID           uint64          `json:"id"`
	Amount       uint64          `json:"amount"`
	Status       string          `json:"status"`
	TrackingCode string          `json:"tracking_code"`
	CreatedAt    time.Time       `json:"created_at"`
	Items        []UserOrderItem `json:"items"`
}

type UserOrderList struct {
	Orders  []UserOrder `json:"orders"`
	HasNext bool        `json:"has_next"`
}

// From/To are YYYY-MM-DD (inclusive); "" means no limit.
type OrderListFilter struct {
	Status string
	Query  string
	From   string
	To     string
	Page   uint8
}

type BulkStatusReq struct {
	IDs    []uint64 `json:"ids"`
	Status string   `json:"status"`
}

type BulkStatusRes struct {
	Updated int64 `json:"updated"`
	Skipped int64 `json:"skipped"`
}