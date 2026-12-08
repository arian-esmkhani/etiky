package service

import (
	"context"
	"fiber-app/dto"
)

// IPaymentService handles online payment flow via Zarinpal.
type IPaymentService interface {
	// StartPayment creates an order from the user's cart and returns the gateway URL.
	StartPayment(ctx context.Context, userId uint64) (*dto.PaymentRes, error)
	// VerifyPayment verifies the gateway callback and finalizes the order.
	VerifyPayment(ctx context.Context, userId uint64, authority, status string) (*dto.VerifyRes, error)
}