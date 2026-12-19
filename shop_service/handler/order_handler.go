package handler

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"fiber-app/service"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/log"
)

type OrderHandler struct {
	service service.IOrderService
}

func NewOrderHandler(service service.IOrderService) *OrderHandler {
	return &OrderHandler{service: service}
}

func orderCtx(c *fiber.Ctx) (context.Context, context.CancelFunc) {
	return context.WithTimeout(c.UserContext(), 5*time.Second)
}

func orderError(c *fiber.Ctx, err error) error {
	switch {
	case errors.Is(err, repo.ErrOrderNotFound):
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"message": "order not found"})
	case errors.Is(err, repo.ErrInvalidTransition):
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"message": err.Error()})
	}
	log.Errorf("Order request failed: %v", err)
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
}

func (h *OrderHandler) GetAddress(c *fiber.Ctx) error {
	ctx, cancel := orderCtx(c)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.SendStatus(fiber.StatusUnauthorized)
	}
	address, err := h.service.GetAddress(ctx, userId)
	if err != nil {
		return orderError(c, err)
	}
	return c.JSON(fiber.Map{"address": address})
}

func (h *OrderHandler) SaveAddress(c *fiber.Ctx) error {
	ctx, cancel := orderCtx(c)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.SendStatus(fiber.StatusUnauthorized)
	}
	var a dto.Address
	if err := c.BodyParser(&a); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid body"})
	}
	if field := helper.ValidateAddress(a); field != "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid field: " + field})
	}
	if err := h.service.SaveAddress(ctx, userId, a); err != nil {
		return orderError(c, err)
	}
	return c.JSON(fiber.Map{"message": "address saved"})
}

func (h *OrderHandler) ListOrders(c *fiber.Ctx) error {
	ctx, cancel := orderCtx(c)
	defer cancel()

	res, err := h.service.List(ctx, c.Query("status"), c.Query("q"), helper.GetPage(c))
	if err != nil {
		return orderError(c, err)
	}
	return c.JSON(res)
}

func (h *OrderHandler) GetOrder(c *fiber.Ctx) error {
	ctx, cancel := orderCtx(c)
	defer cancel()

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid order ID"})
	}
	order, err := h.service.FindByID(ctx, id)
	if err != nil {
		return orderError(c, err)
	}
	return c.JSON(order)
}

func (h *OrderHandler) UpdateStatus(c *fiber.Ctx) error {
	ctx, cancel := orderCtx(c)
	defer cancel()

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	var req dto.UpdateOrderStatusReq
	if err != nil || c.BodyParser(&req) != nil || len(req.TrackingCode) > 50 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid request"})
	}
	if err := h.service.UpdateStatus(ctx, id, req); err != nil {
		return orderError(c, err)
	}
	return c.JSON(fiber.Map{"message": "status updated"})
}

func (h *OrderHandler) ListMyOrders(c *fiber.Ctx) error {
	ctx, cancel := orderCtx(c)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.SendStatus(fiber.StatusUnauthorized)
	}
	res, err := h.service.ListByUser(ctx, userId, helper.GetPage(c))
	if err != nil {
		return orderError(c, err)
	}
	return c.JSON(res)
}