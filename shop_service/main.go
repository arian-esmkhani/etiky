package main

import (
	"context"
	"fiber-app/config"
	"fiber-app/handler"
	"fiber-app/helper"
	"fiber-app/migration"
	"fiber-app/repo"
	"fiber-app/routes"
	"fiber-app/service"
	"fmt"
	"os"
	"time"

	"github.com/gofiber/fiber/v2/log"
	"github.com/gofiber/fiber/v2/middleware/monitor"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables from .env file (optional)
	if err := godotenv.Load(); err != nil {
		log.Errorf("No .env file found, using system env")
	}

	// PostgreSQL connection configuration
	dbConfig := &config.Config{
		Host:     getEnv("DB_HOST", "localhost"),
		Port:     getEnvInt("DB_PORT", 5432),
		User:     getEnv("DB_USER", "postgres"),
		Password: getEnv("DB_PASSWORD", "pass"),
		Database: getEnv("DB_NAME", "etiky_copy"),
		SSLMode:  getEnv("DB_SSLMODE", "disable"),
	}
	
	// Establish database connection pool
	db, err := config.NewConnection(dbConfig)
	if err != nil {
		log.Fatalf("Database connection failed: ", err)
	}
	defer db.Close()
	
	// Apply database schema migrations
	if err := migration.RunMigrations(db); err != nil {
		log.Fatalf("Migration failed: ", err)
	}

	// Initialize Fiber with sonic JSON and production settings
	config.SetupSonic()
	app   := config.SetupFiber()

	// Jwt config
	jwt := helper.NewJWT(helper.Config{
		AccessSecret:  []byte(getEnv("JWT_ACCESS_SECRET", "")),
		Issuer:        getEnv("JWT_ISSUER", ""),
	})
    
	// Dependency Injection Setup
	sliderRepo 	   := repo.NewSliderRepo(db)
	finderRepo	   := repo.NewFinderRepo(db)
	userRepo	   := repo.NewUserRepo(db)
	productRepo    := repo.NewProductRepo(db)
	cartRepo 	   := repo.NewCartRepo(db)
	sliderService  := service.NewSliderService(sliderRepo)
	finderService  := service.NewFinderService(finderRepo)
	otpService := service.NewOTPService(repo.NewOTPRepo(db),
	helper.NewAsanak(config.LoadAsanak()), []byte(os.Getenv("OTP_SECRET")))
	userService := service.NewUserService(userRepo, otpService, jwt)
	productService := service.NewProductService(productRepo)
	cartService    := service.NewCartService(cartRepo)
	sliderHandler  := handler.NewSliderHandler(sliderService)
	finderHandler  := handler.NewFinderHandler(finderService)
	userHandler	   := handler.NewUserHandler(userService)
	productHandler := handler.NewProductHandler(productService)
	cartHandler    := handler.NewCartHandler(cartService)

	// Zarinpal
	zarinpal       := helper.NewZarinpal(config.LoadZarinpal())

	orderRepo      := repo.NewOrderRepo(db)
	paymentService := service.NewPaymentService(orderRepo, zarinpal)
	paymentHandler := handler.NewPaymentHandler(paymentService)

	articleRepo    := repo.NewArticleRepo(db)
	articleService := service.NewArticleService(articleRepo)
	articleHandler := handler.NewArticleHandler(articleService)

	orderService := service.NewOrderService(repo.NewOrderManageRepo(db))
	orderHandler := handler.NewOrderHandler(orderService)

	wishlistService := service.NewWishlistService(repo.NewWishlistRepo(db))
	wishlistHandler := handler.NewWishlistHandler(wishlistService)

	dashboardRepo := repo.NewDashboardRepo(db)
	dashboardService := service.NewDashboardService(dashboardRepo)
	dashboardHandler := handler.NewDashboardHandler(dashboardService)

	pushConfig := config.LoadPush()
	notificationRepo := repo.NewNotificationRepo(db)
	notificationService := service.NewNotificationService(notificationRepo)
	notificationHandler := handler.NewNotificationHandler(notificationService, pushConfig)
	stockAlertService := service.NewStockAlertService(repo.NewStockAlertRepo(db))
	stockAlertHandler := handler.NewStockAlertHandler(stockAlertService)
	reviewHandler := handler.NewReviewHandler(service.NewReviewService(repo.NewReviewRepo(db)))

	siteRepo, err := repo.NewSiteRepo()
	if err != nil {
		log.Fatalf("Failed to load site content: %v", err)
	}
	siteHandler := handler.NewSiteHandler(service.NewSiteService(siteRepo))

	// Register all API routes with the configured handler
	routes.SetupAPIRoutes(app, sliderHandler, finderHandler, userHandler, productHandler,
		cartHandler, paymentHandler, articleHandler, orderHandler, wishlistHandler,
		dashboardHandler, notificationHandler, stockAlertHandler, siteHandler, reviewHandler, 
		jwt)

    // Expose Prometheus-style metrics endpoint
    app.Get("/metrics", monitor.New(monitor.Config{
        Title: "My App Metrics",
    }))

	jobs := service.NewJobService(cartRepo, time.Hour)

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	go jobs.StartJob(ctx)

	if pushConfig.Enabled() {
		go service.NewPushWorker(notificationRepo, helper.NewWebPush(pushConfig)).Start(ctx)
	} else {
		log.Warn("VAPID keys not set: browser push is disabled (in-app notifications still work)")
	}

	// Start HTTP server
	log.Fatal(app.Listen(getEnv("APP_PORT", ":5002")))
}

// getEnv retrieves environment variable or returns default value if not set.
// Logs warnings for missing variables to help with configuration debugging.
func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		log.Infof("Loaded environment variable: %s = %s", key, value)
		return value
	}
	log.Warnf("Environment variable %s not set, using default: %s", key, defaultValue)
	return defaultValue
}

// getEnvInt retrieves integer environment variable or returns default on parse failure.
// Validates format and logs warnings for non-integer values.
func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		var intVal int
		if _, err := fmt.Sscanf(value, "%d", &intVal); err == nil {
			log.Infof("Loaded environment variable: %s = %d", key, intVal)
			return intVal
		}
		log.Warnf("Invalid integer format for %s: %s, using default: %d", key, value, defaultValue)
	}
	log.Warnf("Environment variable %s not set, using default: %d", key, defaultValue)
	return defaultValue
}