package routes

import (
	"fiber-app/handler"
	"fiber-app/helper"
	"fiber-app/middleware"

	"github.com/gofiber/fiber/v2"
)

// SetupAPIRoutes configures all API routes with their middleware and handlers.
// Groups routes under /api prefix with compression, CORS, and rate limiting.
func SetupAPIRoutes(app *fiber.App, sliderHandler *handler.SliderHandler,
	finderHandler *handler.FinderHandler, userHandler *handler.UserHandler,
	productHandler *handler.ProductHandler, cartHandler *handler.CartHandler,
	paymentHandler *handler.PaymentHandler, articleHandler *handler.ArticleHandler,
	orderHandler *handler.OrderHandler, wishlistHandler *handler.WishlistHandler,
	dashboardHandler *handler.DashboardHandler, notificationHandler *handler.NotificationHandler,
	stockAlertHandler *handler.StockAlertHandler, siteHandler *handler.SiteHandler,
	reviewHandler *handler.ReviewHandler, jwt *helper.JWT) {

	api := app.Group("/api",
		middleware.Compression(),
		middleware.CORS(),
	)

	// Serve static images from storage directory
	api.Static("/images", "../storage/images")

	api.Get("/site", siteHandler.Get)

	// Slider routes
	slider := api.Group("/slider", middleware.DefaultLimiter())
	slider.Get("/discount", sliderHandler.GetProductsByDiscount)
	slider.Get("/best-selling", sliderHandler.GetBestSellingProducts)
	slider.Get("/cheapest", sliderHandler.GetCheapestProducts)
	slider.Post("/filter", sliderHandler.GetCheapestProductsByFilter)
	slider.Get("/articles", sliderHandler.GetArticles)

	// Finder routes
	finder := api.Group("/finder", middleware.DefaultLimiter())

	// products
	finder.Get("/cheapest", finderHandler.FindCheapestProducts)
	finder.Get("/discount", finderHandler.FindProductsByDiscount)
	finder.Get("/best-selling", finderHandler.FindBestSellingProducts)
	finder.Post("/filter", finderHandler.FindCheapestProductsByFilter)
	finder.Get("/mark/:mark", finderHandler.FindProductsByMark)

	// search
	finder.Get("/search", finderHandler.SearchProducts)
	finder.Get("/search/suggestions", finderHandler.GetSearchSuggestions)

	// articles
	finder.Get("/articles/title/:title", finderHandler.FindArticleByTitle)
	finder.Get("/articles/slug/:slug", finderHandler.FindArticleBySlug)

	// Auth routes
	auth := api.Group("/auth")
	limit := middleware.AuthLimiter()
	auth.Post("/otp", limit, userHandler.RequestOTP)
	auth.Post("/otp/verify", limit, userHandler.VerifyOTP)
	auth.Post("/admin/login", limit, userHandler.AdminLogin)
	auth.Post("/admin/forgot", limit, userHandler.ForgotPassword)
	auth.Post("/admin/reset", limit, userHandler.ResetPassword)
	auth.Get("/check", middleware.Auth(jwt), userHandler.CheckAuth)
	auth.Post("/logout", userHandler.Logout)

	// Admin routes
	admin := api.Group("/admin", middleware.Auth(jwt),
		middleware.RequireAdmin(), middleware.DefaultLimiter())
	admin.Post("/product", productHandler.CreateProduct)
	admin.Patch("/product/:id", productHandler.UpdateProduct)
	admin.Patch("/product/:id/soft", productHandler.SoftDeleteProduct)
	admin.Delete("/product/:id/permanent", productHandler.HardDeleteProduct)
	admin.Patch("/product/:id/restore", productHandler.RestoreProduct)
	admin.Post("/product/:id/images", productHandler.AddProductImages)
	admin.Delete("/product/:id/images", productHandler.RemoveProductImages)
	admin.Get("/product", productHandler.SearchProducts)
	admin.Get("/product/:id", productHandler.GetAdminProductByID)
	admin.Get("/article", articleHandler.ListArticles)
	admin.Post("/article", articleHandler.CreateArticle)
	admin.Post("/article/image", articleHandler.UploadImage)
	admin.Get("/article/:id", articleHandler.GetArticleByID)
	admin.Patch("/article/:id", articleHandler.UpdateArticle)
	admin.Patch("/article/:id/soft", articleHandler.SoftDeleteArticle)
	admin.Patch("/article/:id/restore", articleHandler.RestoreArticle)
	admin.Delete("/article/:id/permanent", articleHandler.HardDeleteArticle)
	admin.Get("/order", orderHandler.ListOrders)
	admin.Get("/order/:id", orderHandler.GetOrder)
	admin.Patch("/order/:id/status", orderHandler.UpdateStatus)
	admin.Post("/product/:id/shipped", productHandler.AddShippedImages)
	admin.Delete("/product/:id/shipped", productHandler.RemoveShippedImages)
	admin.Patch("/products/prices", productHandler.ChangePrices)
	admin.Patch("/product/:id/quick", productHandler.QuickEditProduct)
	admin.Post("/signup", userHandler.CreateAdminUser)
	admin.Get("/dashboard", dashboardHandler.Get)
	admin.Get("/orders/details", orderHandler.ListDetails)
	admin.Patch("/orders/status", orderHandler.BulkUpdateStatus)
	admin.Post("/notification", notificationHandler.Send)
	admin.Put("/site/banner", siteHandler.UpdateBanner)
	admin.Post("/site/slides", siteHandler.AddSlide)
	admin.Patch("/site/slides/:id", siteHandler.UpdateSlide)
	admin.Delete("/site/slides/:id", siteHandler.DeleteSlide)
	admin.Get("/review", reviewHandler.List)
	admin.Patch("/review/:id/approve", reviewHandler.Approve)
	admin.Delete("/review/:id", reviewHandler.Delete)
	admin.Post("/review/product/:id", reviewHandler.CreateStore)
	admin.Put("/review/product/:id/summary", reviewHandler.SaveSummary)

	review := api.Group("/review", middleware.DefaultLimiter())
	review.Get("/product/:id", reviewHandler.ForProduct)
	review.Get("/eligibility", middleware.Auth(jwt), reviewHandler.Eligibility)
	review.Post("/:id", middleware.Auth(jwt), reviewHandler.Create)

	address := api.Group("/address", middleware.Auth(jwt), middleware.DefaultLimiter())
	address.Get("", orderHandler.GetAddress)
	address.Post("", orderHandler.SaveAddress)

	orders := api.Group("/order", middleware.Auth(jwt), middleware.DefaultLimiter())
	orders.Get("", orderHandler.ListMyOrders)

	// Wishlist routes
	wishlist := api.Group("/wishlist", middleware.Auth(jwt), middleware.DefaultLimiter())
	wishlist.Get("", wishlistHandler.List)
	wishlist.Get("/status", wishlistHandler.Status)
	wishlist.Post("/:id", wishlistHandler.Add)
	wishlist.Delete("/:id", wishlistHandler.Remove)

	// Notification routes (polled by the nav bell, so no shared per-IP limiter)
	notification := api.Group("/notification", middleware.Auth(jwt))
	notification.Get("", notificationHandler.List)
	notification.Get("/unread", notificationHandler.Unread)
	notification.Patch("/read", notificationHandler.MarkAllRead)
	notification.Patch("/:id/read", notificationHandler.MarkRead)
	notification.Get("/push/key", notificationHandler.PushKey)
	notification.Post("/push", notificationHandler.SavePush)
	notification.Delete("/push", notificationHandler.DeletePush)

	// Stock alert routes
	stockAlert := api.Group("/stock-alert", middleware.Auth(jwt), middleware.DefaultLimiter())
	stockAlert.Get("/status", stockAlertHandler.Status)
	stockAlert.Post("/:id", stockAlertHandler.Subscribe)
	stockAlert.Delete("/:id", stockAlertHandler.Unsubscribe)

	// Product routes
	product := api.Group("/product", middleware.DefaultLimiter())
	product.Get("/:id", productHandler.GetProductByID)

	// Cart routes
	cart := api.Group("/cart", middleware.Auth(jwt))
	cart.Post("/:id", cartHandler.AddToCart)
	cart.Patch("/:id", cartHandler.UpdateCartItem)
	cart.Get("", cartHandler.GetCart)
	cart.Delete("/:id", cartHandler.RemoveFromCart)
	cart.Get("/quantity", cartHandler.GetProductQuantity)

	// Payment routes
	payment := api.Group("/payment", middleware.Auth(jwt), middleware.DefaultLimiter())
	payment.Post("/start", paymentHandler.StartPayment)
	payment.Get("/verify", paymentHandler.VerifyPayment)
}