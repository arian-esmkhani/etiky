package handler

import (
	"context"
	"fiber-app/service"
	"time"

	"github.com/gofiber/fiber/v2"
)

type DashboardHandler struct {
	service service.IDashboardService
}

func NewDashboardHandler(service service.IDashboardService) *DashboardHandler {
	return &DashboardHandler{service: service}
}

func (h *DashboardHandler) Get(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), 5*time.Second)
	defer cancel()

	res, err := h.service.Get(ctx)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"message": internalServerErrorMassage,
		})
	}
	return c.Status(fiber.StatusOK).JSON(res)
}