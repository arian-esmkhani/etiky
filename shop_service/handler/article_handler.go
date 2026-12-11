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

type ArticleHandler struct {
	service service.IArticleService
}

func NewArticleHandler(service service.IArticleService) *ArticleHandler {
	return &ArticleHandler{service: service}
}

const articleTimeout = 5 * time.Second

func parseArticleID(c *fiber.Ctx) (uint64, bool) {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	return id, err == nil && id > 0
}

func parseArticleReq(c *fiber.Ctx) (dto.ArticleReq, string) {
	var req dto.ArticleReq
	if err := c.BodyParser(&req); err != nil {
		log.Warnf("Failed to parse article body: %v", err)
		return req, "body"
	}
	return req, helper.ValidateArticle(req)
}

func articleErrorResponse(c *fiber.Ctx, err error) error {
	switch {
	case errors.Is(err, repo.ErrArticleNotFound):
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"message": "article not found"})
	case errors.Is(err, repo.ErrSlugExists):
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"message": "slug already exists"})
	}
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
}

func invalidIDResponse(c *fiber.Ctx) error {
	return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid article ID"})
}

func (h *ArticleHandler) ListArticles(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), articleTimeout)
	defer cancel()

	f := dto.ArticleListFilter{Query: c.Query("q"), State: c.Query("state"), Page: helper.GetPage(c)}
	if f.Query != "" && !helper.ValidText(f.Query) {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid query"})
	}
	if f.State != "" && f.State != "deleted" && !helper.ArticleStatuses[f.State] {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid state"})
	}

	res, err := h.service.ListArticles(ctx, f)
	if err != nil {
		return articleErrorResponse(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(res)
}

func (h *ArticleHandler) GetArticleByID(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), articleTimeout)
	defer cancel()

	id, ok := parseArticleID(c)
	if !ok {
		return invalidIDResponse(c)
	}

	article, err := h.service.GetArticleByID(ctx, id)
	if err != nil {
		return articleErrorResponse(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(article)
}

func (h *ArticleHandler) CreateArticle(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), articleTimeout)
	defer cancel()

	userId, ok := getUserId(c)
	if !ok {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": "unauthorized"})
	}

	req, badField := parseArticleReq(c)
	if badField != "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid field: " + badField})
	}

	id, err := h.service.CreateArticle(ctx, userId, req)
	if err != nil {
		return articleErrorResponse(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"message": "Article created successfully",
		"id":      id,
	})
}

func (h *ArticleHandler) UpdateArticle(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(c.UserContext(), articleTimeout)
	defer cancel()

	id, ok := parseArticleID(c)
	if !ok {
		return invalidIDResponse(c)
	}

	req, badField := parseArticleReq(c)
	if badField != "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid field: " + badField})
	}

	if err := h.service.UpdateArticle(ctx, id, req); err != nil {
		return articleErrorResponse(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": "Article updated successfully"})
}

func (h *ArticleHandler) SoftDeleteArticle(c *fiber.Ctx) error {
	return h.runByID(c, h.service.SoftDeleteArticle, "Article soft deleted successfully")
}

func (h *ArticleHandler) RestoreArticle(c *fiber.Ctx) error {
	return h.runByID(c, h.service.RestoreArticle, "Article restored successfully")
}

func (h *ArticleHandler) HardDeleteArticle(c *fiber.Ctx) error {
	return h.runByID(c, h.service.HardDeleteArticle, "Article hard deleted successfully")
}

// runByID handles id-only actions (soft delete, restore, hard delete)
func (h *ArticleHandler) runByID(c *fiber.Ctx,
	action func(context.Context, uint64) error, successMessage string) error {

	ctx, cancel := context.WithTimeout(c.UserContext(), articleTimeout)
	defer cancel()

	id, ok := parseArticleID(c)
	if !ok {
		return invalidIDResponse(c)
	}

	if err := action(ctx, id); err != nil {
		return articleErrorResponse(c, err)
	}
	return c.Status(fiber.StatusOK).JSON(fiber.Map{"message": successMessage})
}

func (h *ArticleHandler) UploadImage(c *fiber.Ctx) error {
	file, err := c.FormFile("image")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "image is required"})
	}

	path, err := h.service.UploadImage(file)
	if err != nil {
		if errors.Is(err, helper.ErrInvalidImage) {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid image type"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"path": path})
}