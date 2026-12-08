package config

import "os"

type ZarinpalConfig struct {
	MerchantID  string
	CallbackURL string
	Sandbox     bool
}

func LoadZarinpal() ZarinpalConfig {
	return ZarinpalConfig{
		MerchantID:  os.Getenv("ZARINPAL_MERCHANT_ID"),
		CallbackURL: os.Getenv("ZARINPAL_CALLBACK_URL"),
		Sandbox:     os.Getenv("ZARINPAL_SANDBOX") != "false",
	}
}

func (c ZarinpalConfig) baseURL() string {
	if c.Sandbox {
		return "https://sandbox.zarinpal.com/pg/v4/payment"
	}
	return "https://payment.zarinpal.com/pg/v4/payment"
}

func (c ZarinpalConfig) RequestURL() string { return c.baseURL() + "/request.json" }
func (c ZarinpalConfig) VerifyURL() string  { return c.baseURL() + "/verify.json" }

func (c ZarinpalConfig) StartPayURL(authority string) string {
	if c.Sandbox {
		return "https://sandbox.zarinpal.com/pg/StartPay/" + authority
	}
	return "https://payment.zarinpal.com/pg/StartPay/" + authority
}