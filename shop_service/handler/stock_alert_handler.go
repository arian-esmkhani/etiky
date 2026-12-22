package handler

import (
	"context"
	"errors"
	"fiber-app/repo"
	"fiber-app/service"

	"github.com/gofiber/fiber/v2"
)

type StockAlertHandler struct {
	service service.IStockAlertService
}

func NewStockAlertHandler(service service.IStockAlertService) *StockAlertHandler {
	return &StockAlertHandler{service: service}
}

func (h *StockAlertHandler) Status(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), wishlistTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	productId, ok := parseWishlistProductID(c.Query("id"))
	if !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid product ID"})
	}

	waiting, err := h.service.Waiting(ctx, userId, productId)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
	}
	return c.JSON(fiber.Map{"waiting": waiting})
}

func (h *StockAlertHandler) Subscribe(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), wishlistTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	productId, ok := parseWishlistProductID(c.Params("id"))
	if !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid product ID"})
	}

	if err := h.service.Subscribe(ctx, userId, productId); err != nil {
		if errors.Is(err, repo.ErrStockAlertUnavailable) {
			return c.Status(fiber.StatusConflict).JSON(fiber.Map{"message": "product is in stock or not found"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"message": "stock alert created"})
}

func (h *StockAlertHandler) Unsubscribe(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), wishlistTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	productId, ok := parseWishlistProductID(c.Params("id"))
	if !ok {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid product ID"})
	}

	if err := h.service.Unsubscribe(ctx, userId, productId); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
	}
	return c.JSON(fiber.Map{"message": "stock alert removed"})
}