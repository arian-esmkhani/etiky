package helper

import (
	"bytes"
	"context"
	"fiber-app/config"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/bytedance/sonic"
)

type Asanak struct {
	cfg    config.AsanakConfig
	client *http.Client
}

func NewAsanak(cfg config.AsanakConfig) *Asanak {
	return &Asanak{cfg: cfg, client: &http.Client{Timeout: 8 * time.Second}}
}

func (a *Asanak) SendOTP(ctx context.Context, number, code string) error {
	payload, err := sonic.Marshal(map[string]any{
		"username":    a.cfg.Username,
		"password":    a.cfg.Password,
		"template_id": a.cfg.TemplateID,
		"destination": number,
		"parameters":  map[string]string{"code": code},
	})
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost,
		a.cfg.BaseURL+"/webservice/v2rest/template", bytes.NewReader(payload))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	res, err := a.client.Do(req)
	if err != nil {
		return fmt.Errorf("asanak request failed: %w", err)
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(io.LimitReader(res.Body, 4096))

	var parsed struct {
		Meta struct {
			Status  int    `json:"status"`
			Message string `json:"message"`
		} `json:"meta"`
	}
	err = sonic.Unmarshal(body, &parsed)
	if res.StatusCode != http.StatusOK || err != nil ||
		(parsed.Meta.Status != 0 && parsed.Meta.Status != http.StatusOK) {
		return fmt.Errorf("asanak rejected: http=%d body=%s", res.StatusCode, body)
	}
	return nil
}