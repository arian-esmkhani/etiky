package service

import (
	"context"
	"fiber-app/repo"
	"time"

	"github.com/gofiber/fiber/v2/log"
)

type IJobService interface {
	// StartJob runs the periodic jobs until ctx is cancelled.
	StartJob(ctx context.Context)
	DeleteExpiredCards(ctx context.Context)
}

type jobService struct {
	cartRepo repo.ICartRepo
	interval time.Duration
}

func NewJobService(cartRepo repo.ICartRepo, interval time.Duration) IJobService {
	return &jobService{cartRepo: cartRepo, interval: interval}
}

func (s *jobService) StartJob(ctx context.Context) {
	ticker := time.NewTicker(s.interval)
	defer ticker.Stop()

	for {
		s.DeleteExpiredCards(ctx) // also runs once on startup

		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

func (s *jobService) DeleteExpiredCards(ctx context.Context) {
	ctx, cancel := context.WithTimeout(ctx, 60*time.Second)
	defer cancel()

	count, err := s.cartRepo.DeleteExpiredCards(ctx)
	if err != nil {
		log.Errorf("Failed to delete expired carts: %v", err)
		return
	}

	if count > 0 {
		log.Infof("%d expired cart items deleted successfully", count)
	}
}