package config

import "os"

type AsanakConfig struct {
	BaseURL, Username, Password, TemplateID string
}

func LoadAsanak() AsanakConfig {
	base := os.Getenv("ASANAK_BASE_URL")
	if base == "" {
		base = "https://api.asanak.ir"
	}
	return AsanakConfig{
		BaseURL:    base,
		Username:   os.Getenv("ASANAK_USERNAME"),
		Password:   os.Getenv("ASANAK_PASSWORD"),
		TemplateID: os.Getenv("ASANAK_TEMPLATE_ID"),
	}
}