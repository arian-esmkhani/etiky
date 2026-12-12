package service

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"fmt"

	"github.com/gofiber/fiber/v2/log"
)

type paymentService struct {
	repo     repo.IOrderRepo
	zarinpal *helper.Zarinpal
}

func NewPaymentService(repo repo.IOrderRepo, zarinpal *helper.Zarinpal) IPaymentService {
	return &paymentService{repo: repo, zarinpal: zarinpal}
}

// Prices are stored in Toman, Zarinpal expects Rial.
const tomanToRial uint64 = 10

var ErrPaymentForbidden = errors.New("order does not belong to user")

func (s *paymentService) StartPayment(ctx context.Context, userId uint64) (*dto.PaymentRes, error) {
	order, err := s.repo.CreateFromCart(ctx, userId)
	if err != nil {
		log.Errorf("Failed to create order: user_id=%d, error=%v", userId, err)
		return nil, err
	}

	authority, err := s.zarinpal.Request(ctx, order.Amount*tomanToRial,
		fmt.Sprintf("پرداخت سفارش شماره %d", order.ID))
	if err != nil {
		log.Errorf("Zarinpal request failed: order_id=%d, error=%v", order.ID, err)
		_ = s.repo.MarkFailed(ctx, order.ID)
		return nil, err
	}

	if err := s.repo.SetAuthority(ctx, order.ID, authority); err != nil {
		log.Errorf("Failed to save authority: order_id=%d, error=%v", order.ID, err)
		return nil, err
	}

	return &dto.PaymentRes{PaymentURL: s.zarinpal.PayURL(authority)}, nil
}

func (s *paymentService) VerifyPayment(ctx context.Context, userId uint64,
	authority, status string) (*dto.VerifyRes, error) {

	order, err := s.repo.FindByAuthority(ctx, authority)
	if err != nil {
		log.Errorf("Order not found: authority=%s, error=%v", authority, err)
		return nil, err
	}

	if order.UserID != userId {
		log.Warnf("Payment verify forbidden: user_id=%d, order_id=%d", userId, order.ID)
		return nil, ErrPaymentForbidden
	}

	if order.Status != "pending" && order.Status != "failed" {
		return &dto.VerifyRes{Success: true, OrderID: order.ID}, nil
	}

	// User cancelled on the gateway page
	if status != "OK" {
		_ = s.repo.MarkFailed(ctx, order.ID)
		return &dto.VerifyRes{Success: false, OrderID: order.ID}, nil
	}

	refId, err := s.zarinpal.Verify(ctx, order.Amount*tomanToRial, authority)
	if err != nil {
		log.Errorf("Zarinpal verify failed: order_id=%d, error=%v", order.ID, err)
		_ = s.repo.MarkFailed(ctx, order.ID)
		return &dto.VerifyRes{Success: false, OrderID: order.ID}, nil
	}

	if err := s.repo.MarkPaid(ctx, order.ID, refId); err != nil {
		log.Errorf("Failed to finalize order: order_id=%d, ref_id=%d, error=%v", order.ID, refId, err)
		return nil, err
	}

	return &dto.VerifyRes{Success: true, RefID: refId, OrderID: order.ID}, nil
}