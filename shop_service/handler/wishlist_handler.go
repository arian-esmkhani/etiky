package handler

import (
	"context"
	"errors"
	"fiber-app/helper"
	"fiber-app/repo"
	"fiber-app/service"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
)

type WishlistHandler struct {
	service service.IWishlistService
}

func NewWishlistHandler(service service.IWishlistService) *WishlistHandler {
	return &WishlistHandler{service: service}
}

const wishlistTimeout = 3 * time.Second

func parseWishlistProductID(raw string) (uint64, bool) {
	id, err := strconv.ParseUint(raw, 10, 64)
	return id, err == nil && id >= 1 && id <= 999999
}

func wishlistError(c *fiber.Ctx, err error) error {
	if errors.Is(err, repo.ErrWishlistProductNotFound) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"message": "product not found"})
	}
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
}

func (h *WishlistHandler) List(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), wishlistTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}

	res, err := h.service.List(ctx, userId, helper.GetPage(c))
	if err != nil {
		return wishlistError(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(res)
}

func (h *WishlistHandler) Status(c *fiber.Ctx) error {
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

	exists, err := h.service.Exists(ctx, userId, productId)
	if err != nil {
		return wishlistError(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(fiber.Map{"inWishlist": exists})
}

func (h *WishlistHandler) Add(c *fiber.Ctx) error {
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

	if err := h.service.Add(ctx, userId, productId); err != nil {
		return wishlistError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"message": "Added to wishlist"})
}

func (h *WishlistHandler) Remove(c *fiber.Ctx) error {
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

	if err := h.service.Remove(ctx, userId, productId); err != nil {
		return wishlistError(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Removed from wishlist"})
}