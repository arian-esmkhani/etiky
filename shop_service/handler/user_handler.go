package handler

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"fiber-app/service"
	"os"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/log"
)

type UserHandler struct{ service service.IUserService }

func NewUserHandler(service service.IUserService) *UserHandler {
	return &UserHandler{service: service}
}

type authReq struct {
	Number   string `json:"number"`
	Code     string `json:"code"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

func authCtx(c *fiber.Ctx) (context.Context, context.CancelFunc) {
	return context.WithTimeout(c.UserContext(), 10*time.Second)
}

// parseAuth parses the body; the phone number is required by every auth route.
func parseAuth(c *fiber.Ctx) (authReq, bool) {
	var r authReq
	ok := c.BodyParser(&r) == nil && helper.PhoneRegex.MatchString(r.Number)
	return r, ok
}

func badAuth(c *fiber.Ctx) error {
	return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"message": "invalid input"})
}

func authError(c *fiber.Ctx, err error) error {
	switch {
	case errors.Is(err, service.ErrInvalidOTP), errors.Is(err, service.ErrBadCredentials):
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"message": err.Error()})
	case errors.Is(err, repo.ErrUserExists):
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"message": err.Error()})
	}
	log.Errorf("Auth request failed: %v", err)
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"message": internalServerErrorMassage})
}

func setSession(c *fiber.Ctx, value string, ttl time.Duration) {
	c.Cookie(&fiber.Cookie{
		Name:     "access_token",
		Value:    value,
		Expires:  time.Now().Add(ttl),
		HTTPOnly: true,
		Secure:   os.Getenv("COOKIE_SECURE") == "true",
		SameSite: "Lax", // keeps the session on return from the payment gateway
		Path:     "/",
	})
}

func (h *UserHandler) RequestOTP(c *fiber.Ctx) error {
	ctx, cancel := authCtx(c)
	defer cancel()
	r, ok := parseAuth(c)
	if !ok {
		return badAuth(c)
	}
	wait, err := h.service.RequestOTP(ctx, r.Number)
	if errors.Is(err, service.ErrOTPCooldown) {
		return c.Status(fiber.StatusTooManyRequests).JSON(fiber.Map{"retry_after": wait})
	}
	if err != nil {
		return authError(c, err)
	}
	log.Infof("ip=%s remote=%s xff=%s", c.IP(), c.Context().RemoteIP(), c.Get(fiber.HeaderXForwardedFor))
	return c.JSON(fiber.Map{"retry_after": wait})
}

func (h *UserHandler) VerifyOTP(c *fiber.Ctx) error {
	ctx, cancel := authCtx(c)
	defer cancel()
	r, ok := parseAuth(c)
	if !ok || !helper.OTPRegex.MatchString(r.Code) {
		return badAuth(c)
	}
	token, err := h.service.VerifyOTP(ctx, r.Number, r.Code, r.Remember)
	if err != nil {
		return authError(c, err)
	}
	ttl := helper.SessionTTL
	if r.Remember {
		ttl = helper.RememberTTL
	}
	setSession(c, token, ttl)
	return c.JSON(fiber.Map{"success": true})
}

func (h *UserHandler) AdminLogin(c *fiber.Ctx) error {
	ctx, cancel := authCtx(c)
	defer cancel()
	r, ok := parseAuth(c)
	if !ok || !helper.PasswordRegex.MatchString(r.Password) {
		return badAuth(c)
	}
	token, err := h.service.AdminLogin(ctx, dto.LoginDto{Number: r.Number, Password: r.Password})
	if err != nil {
		return authError(c, err)
	}
	setSession(c, token, helper.SessionTTL)
	return c.JSON(fiber.Map{"success": true})
}

func (h *UserHandler) ForgotPassword(c *fiber.Ctx) error {
	ctx, cancel := authCtx(c)
	defer cancel()
	r, ok := parseAuth(c)
	if !ok {
		return badAuth(c)
	}
	if err := h.service.ForgotPassword(ctx, r.Number); err != nil {
		return authError(c, err)
	}
	return c.JSON(fiber.Map{"retry_after": service.OTPSeconds})
}

func (h *UserHandler) ResetPassword(c *fiber.Ctx) error {
	ctx, cancel := authCtx(c)
	defer cancel()
	r, ok := parseAuth(c)
	if !ok || !helper.OTPRegex.MatchString(r.Code) || !helper.PasswordRegex.MatchString(r.Password) {
		return badAuth(c)
	}
	if err := h.service.ResetPassword(ctx, r.Number, r.Code, r.Password); err != nil {
		return authError(c, err)
	}
	return c.JSON(fiber.Map{"message": "password updated"})
}

func (h *UserHandler) CreateAdminUser(c *fiber.Ctx) error {
	ctx, cancel := authCtx(c)
	defer cancel()
	r, ok := parseAuth(c)
	if !ok || !helper.PasswordRegex.MatchString(r.Password) {
		return badAuth(c)
	}
	if err := h.service.CreateAdminUser(ctx, dto.LoginDto{Number: r.Number, Password: r.Password}); err != nil {
		return authError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(fiber.Map{"message": "admin created"})
}

func (h *UserHandler) CheckAuth(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{"authenticated": true, "role": c.Locals("role")})
}

func (h *UserHandler) Logout(c *fiber.Ctx) error {
	setSession(c, "", -time.Hour)
	return c.JSON(fiber.Map{"message": "logged out"})
}