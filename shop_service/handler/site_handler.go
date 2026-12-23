package handler

import (
	"errors"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/service"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/log"
)

type SiteHandler struct {
	service service.ISiteService
}

func NewSiteHandler(service service.ISiteService) *SiteHandler {
	return &SiteHandler{service: service}
}

// Fiber reuses request buffers; anything kept in memory must be cloned
func keep(v string) string { return strings.Clone(strings.TrimSpace(v)) }

func (h *SiteHandler) Get(c *fiber.Ctx) error {
	return c.JSON(h.service.Get())
}

// respond returns the fresh content after a change
func (h *SiteHandler) respond(c *fiber.Ctx, err error) error {
	status, message := fiber.StatusInternalServerError, internalServerErrorMassage
	switch {
	case err == nil:
		return h.Get(c)
	case errors.Is(err, service.ErrSlideNotFound):
		status, message = fiber.StatusNotFound, err.Error()
	case errors.Is(err, service.ErrTooManySlides), errors.Is(err, helper.ErrInvalidImage):
		status, message = fiber.StatusBadRequest, err.Error()
	default:
		log.Errorf("Site content update failed: %v", err)
	}
	return c.Status(status).JSON(fiber.Map{"message": message})
}

func badSite(c *fiber.Ctx, message string) error {
	return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": message})
}

func (h *SiteHandler) UpdateBanner(c *fiber.Ctx) error {
	var b dto.Banner
	if err := c.BodyParser(&b); err != nil {
		return badSite(c, "invalid request body")
	}
	b.Text, b.Link = keep(b.Text), keep(b.Link)
	if utf8.RuneCountInString(b.Text) > 150 || (b.Link != "" && !helper.ValidLink(b.Link)) {
		return badSite(c, "invalid banner")
	}
	return h.respond(c, h.service.UpdateBanner(b))
}

func (h *SiteHandler) AddSlide(c *fiber.Ctx) error {
	link := keep(c.FormValue("link"))
	file, err := c.FormFile("image")
	if err != nil || !helper.ValidLink(link) {
		return badSite(c, "image and valid link are required")
	}
	return h.respond(c, h.service.AddSlide(link, file))
}

func (h *SiteHandler) UpdateSlide(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	link := keep(c.FormValue("link"))
	if err != nil || !helper.ValidLink(link) {
		return badSite(c, "invalid slide")
	}
	file, err := c.FormFile("image")
	if err != nil {
		file = nil // keep the current image
	}
	return h.respond(c, h.service.UpdateSlide(id, link, file))
}

func (h *SiteHandler) DeleteSlide(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return badSite(c, "invalid slide ID")
	}
	return h.respond(c, h.service.DeleteSlide(id))
}