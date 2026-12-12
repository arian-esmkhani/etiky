package handler

import (
	"context"
	"errors"
	"fiber-app/repo"
	"fiber-app/service"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/log"
)

type PaymentHandler struct {
	service service.IPaymentService
}

func NewPaymentHandler(service service.IPaymentService) *PaymentHandler {
	return &PaymentHandler{service: service}
}

func getUserId(c *fiber.Ctx) (uint64, bool) {
	userId, ok := c.Locals("userId").(uint64)
	return userId, ok && userId > 0
}

func (h *PaymentHandler) StartPayment(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}

	result, err := h.service.StartPayment(ctx, userId)
	if err != nil {
		if errors.Is(err, repo.ErrEmptyCart) {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "cart is empty"})
		}
		if errors.Is(err, repo.ErrNoAddress) {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": err.Error()})
		}
		log.Errorf("Failed to start payment: user_id=%d, error=%v", userId, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": internalServerErrorMassage,
		})
	}

	return c.Status(fiber.StatusOK).JSON(result)
}

func (h *PaymentHandler) VerifyPayment(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), 10*time.Second)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}

	authority := c.Query("authority")
	status := c.Query("status")
	if len(authority) < 10 || len(authority) > 100 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid authority"})
	}

	result, err := h.service.VerifyPayment(ctx, userId, authority, status)
	if err != nil {
		switch {
		case errors.Is(err, repo.ErrOrderNotFound):
			return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"message": "order not found"})
		case errors.Is(err, service.ErrPaymentForbidden):
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"message": "forbidden"})
		}
		log.Errorf("Failed to verify payment: authority=%s, error=%v", authority, err)
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": internalServerErrorMassage,
		})
	}

	return c.Status(fiber.StatusOK).JSON(result)
}