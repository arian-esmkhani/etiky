package models

import (
	"time"
)

type OrderStatus string

const (
	OrderStatusPending OrderStatus = "pending"
	OrderStatusPaid    OrderStatus = "paid"
	OrderStatusFailed  OrderStatus = "failed"
)

type Order struct {
	ID        uint64      `db:"id"`
	UserID    uint64      `db:"user_id"`
	Amount    uint64      `db:"amount"`
	Authority *string     `db:"authority"`
	RefID     *int64      `db:"ref_id"`
	Status    OrderStatus `db:"status"`
	CreatedAt time.Time   `db:"created_at"`
	PaidAt    *time.Time  `db:"paid_at"`

	Items []OrderItem `db:"-"`
}

type OrderItem struct {
	ID        uint64 `db:"id"`
	OrderID   uint64 `db:"order_id"`
	ProductID uint64 `db:"product_id"`
	Quantity  int32  `db:"quantity"`
	UnitPrice uint64 `db:"unit_price"`

	Product *Product `db:"-"`
}