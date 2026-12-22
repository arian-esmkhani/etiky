package helper

import (
	"context"
	"encoding/json"
	"fiber-app/config"
	"fiber-app/dto"
	"fmt"
	"net/http"
	"time"

	webpush "github.com/SherClockHolmes/webpush-go"
)

type WebPush struct {
	cfg    config.PushConfig
	client *http.Client
}

func NewWebPush(cfg config.PushConfig) *WebPush {
	return &WebPush{cfg: cfg, client: &http.Client{Timeout: 8 * time.Second}}
}

type pushPayload struct {
	ID    uint64 `json:"id"`
	Title string `json:"title"`
	Body  string `json:"body"`
	Link  string `json:"link"`
}

// Send delivers one push. gone is true when the browser subscription no longer exists.
func (w *WebPush) Send(ctx context.Context, p dto.PendingPush) (gone bool, err error) {
	body, err := json.Marshal(pushPayload{ID: p.ID, Title: p.Title, Body: p.Body, Link: p.Link})
	if err != nil {
		return false, err
	}

	res, err := webpush.SendNotificationWithContext(ctx, body, &webpush.Subscription{
		Endpoint: p.Endpoint,
		Keys:     webpush.Keys{P256dh: p.P256dh, Auth: p.Auth},
	}, &webpush.Options{
		HTTPClient:      w.client,
		Subscriber:      w.cfg.Subject,
		VAPIDPublicKey:  w.cfg.PublicKey,
		VAPIDPrivateKey: w.cfg.PrivateKey,
		TTL:             3600,
		Urgency:         webpush.UrgencyNormal,
	})
	if err != nil {
		return false, err
	}
	defer res.Body.Close()

	switch {
	case res.StatusCode == http.StatusGone || res.StatusCode == http.StatusNotFound:
		return true, nil
	case res.StatusCode >= 300:
		return false, fmt.Errorf("push service responded %d", res.StatusCode)
	}
	return false, nil
}