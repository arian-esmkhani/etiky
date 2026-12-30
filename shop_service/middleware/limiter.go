package middleware

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"
)

func DefaultLimiter() fiber.Handler {
	return limiter.New(limiter.Config{
		Max:        80,
		Expiration: 1 * time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
	})
}

// AuthLimiter protects SMS credit and passwords from abuse.
func AuthLimiter() fiber.Handler {
	return limiter.New(limiter.Config{
		Max:          15,
		Expiration:   10 * time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string { return c.IP() },
	})
}