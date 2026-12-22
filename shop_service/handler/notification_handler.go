package handler

import (
	"context"
	"errors"
	"fiber-app/config"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"fiber-app/service"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
)

type NotificationHandler struct {
	service service.INotificationService
	push    config.PushConfig
}

func NewNotificationHandler(service service.INotificationService, push config.PushConfig) *NotificationHandler {
	return &NotificationHandler{service: service, push: push}
}

const notificationTimeout = 3 * time.Second

func badNotification(c *fiber.Ctx, message string) error {
	return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": message})
}

func notificationError(c *fiber.Ctx, err error) error {
	if errors.Is(err, repo.ErrNotificationUserNotFound) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"message": "user not found"})
	}
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
}

func (h *NotificationHandler) List(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), notificationTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	res, err := h.service.List(ctx, userId, helper.GetPage(c))
	if err != nil {
		return notificationError(c, err)
	}
	return c.JSON(res)
}

func (h *NotificationHandler) Unread(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), notificationTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	count, err := h.service.UnreadCount(ctx, userId)
	if err != nil {
		return notificationError(c, err)
	}
	return c.JSON(fiber.Map{"count": count})
}

func (h *NotificationHandler) MarkRead(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), notificationTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || id == 0 {
		return badNotification(c, "invalid notification ID")
	}
	if err := h.service.MarkRead(ctx, userId, id); err != nil {
		return notificationError(c, err)
	}
	return c.JSON(fiber.Map{"message": "marked as read"})
}

func (h *NotificationHandler) MarkAllRead(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), notificationTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	if err := h.service.MarkAllRead(ctx, userId); err != nil {
		return notificationError(c, err)
	}
	return c.JSON(fiber.Map{"message": "all marked as read"})
}

func (h *NotificationHandler) PushKey(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"public_key": h.push.PublicKey, "enabled": h.push.Enabled()})
}

func (h *NotificationHandler) SavePush(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), notificationTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	var sub dto.PushSubscriptionReq
	if err := c.BodyParser(&sub); err != nil {
		return badNotification(c, "invalid request body")
	}
	if badField := helper.ValidatePushSubscription(sub); badField != "" {
		return badNotification(c, "invalid field: "+badField)
	}
	if err := h.service.SavePush(ctx, userId, sub); err != nil {
		return notificationError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"message": "subscribed"})
}

func (h *NotificationHandler) DeletePush(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), notificationTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}
	var req struct {
		Endpoint string `json:"endpoint"`
	}
	if err := c.BodyParser(&req); err != nil || req.Endpoint == "" || len(req.Endpoint) > 1000 {
		return badNotification(c, "invalid request body")
	}
	if err := h.service.DeletePush(ctx, userId, req.Endpoint); err != nil {
		return notificationError(c, err)
	}
	return c.JSON(fiber.Map{"message": "unsubscribed"})
}

// Send is admin-only (registered inside the admin group).
func (h *NotificationHandler) Send(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), 30*time.Second)
	defer cancel()

	var req dto.NotificationSendReq
	if err := c.BodyParser(&req); err != nil {
		return badNotification(c, "invalid request body")
	}
	req.Number = strings.TrimSpace(req.Number)
	req.Title = strings.TrimSpace(req.Title)
	req.Body = strings.TrimSpace(req.Body)
	req.Link = strings.TrimSpace(req.Link)

	if badField := helper.ValidateNotification(req); badField != "" {
		return badNotification(c, "invalid field: "+badField)
	}

	res, err := h.service.Send(ctx, req)
	if err != nil {
		return notificationError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(res)
}