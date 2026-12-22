package service

import (
	"context"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"sync"
	"time"

	"github.com/gofiber/fiber/v2/log"
)

const (
	pushInterval    = 5 * time.Second
	pushBatch       = 500 // notifications per tick
	pushConcurrency = 10
	pushTimeout     = 10 * time.Second
)

// PushWorker delivers new notifications to browsers. Delivery is at-most-once:
// a notification is claimed in the database before sending, so a restart never duplicates it.
type PushWorker struct {
	repo repo.INotificationRepo
	push *helper.WebPush
}

func NewPushWorker(repo repo.INotificationRepo, push *helper.WebPush) *PushWorker {
	return &PushWorker{repo: repo, push: push}
}

// Start runs until ctx is cancelled.
func (w *PushWorker) Start(ctx context.Context) {
	ticker := time.NewTicker(pushInterval)
	defer ticker.Stop()

	for {
		w.flush(ctx)

		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

func (w *PushWorker) flush(ctx context.Context) {
	claimCtx, cancel := context.WithTimeout(ctx, pushTimeout)
	items, err := w.repo.ClaimUnpushed(claimCtx, pushBatch)
	cancel()
	if err != nil {
		log.Errorf("Push worker failed to claim notifications: %v", err)
		return
	}
	if len(items) == 0 {
		return
	}

	var wg sync.WaitGroup
	sem := make(chan struct{}, pushConcurrency)
	for _, item := range items {
		wg.Add(1)
		sem <- struct{}{}
		go func(p dto.PendingPush) {
			defer func() { <-sem; wg.Done() }()
			w.deliver(ctx, p)
		}(item)
	}
	wg.Wait()
}

func (w *PushWorker) deliver(ctx context.Context, p dto.PendingPush) {
	sendCtx, cancel := context.WithTimeout(ctx, pushTimeout)
	defer cancel()

	gone, err := w.push.Send(sendCtx, p)
	switch {
	case gone:
		// The browser unsubscribed: forget it
		if err := w.repo.DeletePushByEndpoint(ctx, p.Endpoint); err != nil {
			log.Warnf("Push worker failed to drop expired subscription: %v", err)
		}
	case err != nil:
		log.Warnf("Push delivery failed (notification %d): %v", p.ID, err)
	}
}