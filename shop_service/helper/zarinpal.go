package helper

import (
	"bytes"
	"context"
	"errors"
	"fiber-app/config"
	"fmt"
	"net/http"
	"time"

	"github.com/bytedance/sonic"
	"github.com/gofiber/fiber/v2/log"
)

type Zarinpal struct {
	cfg    config.ZarinpalConfig
	client *http.Client
}

func NewZarinpal(cfg config.ZarinpalConfig) *Zarinpal {
	return &Zarinpal{cfg: cfg, client: &http.Client{Timeout: 8 * time.Second}}
}

type zpResponse struct {
	Data   sonic.NoCopyRawMessage `json:"data"`
	Errors interface{}            `json:"errors"`
}

type requestData struct {
	Code      int    `json:"code"`
	Authority string `json:"authority"`
}

type verifyData struct {
	Code  int   `json:"code"`
	RefID int64 `json:"ref_id"`
}

func (z *Zarinpal) post(ctx context.Context, url string, body map[string]interface{}, out interface{}) error {
	payload, err := sonic.Marshal(body)
	if err != nil {
		return err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(payload))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")

	res, err := z.client.Do(req)
	if err != nil {
		return fmt.Errorf("zarinpal request failed: %w", err)
	}
	defer res.Body.Close()

	var parsed zpResponse
	if err := sonic.ConfigDefault.NewDecoder(res.Body).Decode(&parsed); err != nil {
		return fmt.Errorf("zarinpal decode failed: %w", err)
	}

	if len(parsed.Data) == 0 || string(parsed.Data) == "[]" {
		log.Errorf("zarinpal errors: %v", parsed.Errors)
		return errors.New("zarinpal rejected the request")
	}

	return sonic.Unmarshal(parsed.Data, out)
}

// Request creates a payment and returns authority. amount is in Rial.
func (z *Zarinpal) Request(ctx context.Context, amountRial uint64, description string) (string, error) {
	var data requestData
	err := z.post(ctx, z.cfg.RequestURL(), map[string]interface{}{
		"merchant_id":  z.cfg.MerchantID,
		"amount":       amountRial,
		"callback_url": z.cfg.CallbackURL,
		"description":  description,
	}, &data)
	if err != nil {
		return "", err
	}
	if data.Code != 100 || data.Authority == "" {
		return "", fmt.Errorf("zarinpal request code: %d", data.Code)
	}
	return data.Authority, nil
}

// Verify checks a payment. Code 100 = verified, 101 = already verified.
func (z *Zarinpal) Verify(ctx context.Context, amountRial uint64, authority string) (int64, error) {
	var data verifyData
	err := z.post(ctx, z.cfg.VerifyURL(), map[string]interface{}{
		"merchant_id": z.cfg.MerchantID,
		"amount":      amountRial,
		"authority":   authority,
	}, &data)
	if err != nil {
		return 0, err
	}
	if data.Code != 100 && data.Code != 101 {
		return 0, fmt.Errorf("zarinpal verify code: %d", data.Code)
	}
	return data.RefID, nil
}

func (z *Zarinpal) PayURL(authority string) string {
	return z.cfg.StartPayURL(authority)
}