package handler

import (
	"context"
	"errors"
	"fiber-app/helper"
	"fiber-app/repo"
	"fiber-app/service"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/log"
)

type ReviewHandler struct{ service service.IReviewService }

func NewReviewHandler(s service.IReviewService) *ReviewHandler { return &ReviewHandler{service: s} }

func reviewCtx(c *fiber.Ctx) (context.Context, context.CancelFunc) {
	return context.WithTimeout(c.UserContext(), 3*time.Second)
}

func reviewFail(c *fiber.Ctx, status int, message string) error {
	return c.Status(status).JSON(fiber.Map{"message": message})
}

func reviewResult(c *fiber.Ctx, err error, data any) error {
	switch {
	case err == nil:
		return c.JSON(data)
	case errors.Is(err, repo.ErrReviewNotAllowed):
		return reviewFail(c, fiber.StatusForbidden, err.Error())
	case errors.Is(err, repo.ErrReviewNotFound):
		return reviewFail(c, fiber.StatusNotFound, err.Error())
	}
	log.Errorf("Review request failed: %v", err)
	return reviewFail(c, fiber.StatusInternalServerError, internalServerErrorMassage)
}

func paramID(c *fiber.Ctx) (uint64, bool) {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	return id, err == nil && id > 0
}

func reviewBody(c *fiber.Ctx, min, max int) (string, bool) {
	var req struct {
		Body string `json:"body"`
	}
	if c.BodyParser(&req) != nil {
		return "", false
	}
	body := strings.TrimSpace(req.Body)
	n := utf8.RuneCountInString(body)
	return body, n >= min && n <= max
}

var reviewOK = fiber.Map{"message": "ok"}

func (h *ReviewHandler) ForProduct(c *fiber.Ctx) error {
	ctx, cancel := reviewCtx(c)
	defer cancel()
	id, ok := paramID(c)
	if !ok {
		return reviewFail(c, fiber.StatusBadRequest, "invalid ID")
	}
	res, err := h.service.ForProduct(ctx, id)
	return reviewResult(c, err, res)
}

func (h *ReviewHandler) Eligibility(c *fiber.Ctx) error {
	ctx, cancel := reviewCtx(c)
	defer cancel()
	userId, ok := getUserId(c)
	id, valid := parseWishlistProductID(c.Query("id"))
	if !ok || !valid {
		return reviewFail(c, fiber.StatusBadRequest, "invalid request")
	}
	can, err := h.service.CanReview(ctx, userId, id)
	return reviewResult(c, err, fiber.Map{"can_review": can})
}

// write handles both buyer and store comments.
func (h *ReviewHandler) write(c *fiber.Ctx,
	save func(context.Context, uint64, uint64, string) error) error {
	ctx, cancel := reviewCtx(c)
	defer cancel()
	userId, ok := getUserId(c)
	id, valid := paramID(c)
	body, good := reviewBody(c, 3, 500)
	if !ok || !valid || !good {
		return reviewFail(c, fiber.StatusBadRequest, "invalid input")
	}
	return reviewResult(c, save(ctx, userId, id, body), reviewOK)
}

func (h *ReviewHandler) Create(c *fiber.Ctx) error      { return h.write(c, h.service.Create) }
func (h *ReviewHandler) CreateStore(c *fiber.Ctx) error { return h.write(c, h.service.CreateStore) }

func (h *ReviewHandler) SaveSummary(c *fiber.Ctx) error {
	ctx, cancel := reviewCtx(c)
	defer cancel()
	id, ok := paramID(c)
	body, good := reviewBody(c, 0, 1000)
	if !ok || !good {
		return reviewFail(c, fiber.StatusBadRequest, "invalid input")
	}
	return reviewResult(c, h.service.SaveSummary(ctx, id, body), reviewOK)
}

func (h *ReviewHandler) List(c *fiber.Ctx) error {
	ctx, cancel := reviewCtx(c)
	defer cancel()
	res, err := h.service.List(ctx, c.Query("pending") == "true", helper.GetPage(c))
	return reviewResult(c, err, res)
}

func (h *ReviewHandler) byID(c *fiber.Ctx, action func(context.Context, uint64) error) error {
	ctx, cancel := reviewCtx(c)
	defer cancel()
	id, ok := paramID(c)
	if !ok {
		return reviewFail(c, fiber.StatusBadRequest, "invalid ID")
	}
	return reviewResult(c, action(ctx, id), reviewOK)
}

func (h *ReviewHandler) Approve(c *fiber.Ctx) error { return h.byID(c, h.service.Approve) }
func (h *ReviewHandler) Delete(c *fiber.Ctx) error  { return h.byID(c, h.service.Delete) }