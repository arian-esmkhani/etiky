package config

import "os"

type PushConfig struct {
	PublicKey  string
	PrivateKey string
	Subject    string
}

func LoadPush() PushConfig {
	subject := os.Getenv("VAPID_SUBJECT")
	if subject == "" {
		subject = "mailto:admin@example.com"
	}
	return PushConfig{
		PublicKey:  os.Getenv("VAPID_PUBLIC_KEY"),
		PrivateKey: os.Getenv("VAPID_PRIVATE_KEY"),
		Subject:    subject,
	}
}

// Enabled is false until both VAPID keys are set; in-app notifications work without push.
func (c PushConfig) Enabled() bool { return c.PublicKey != "" && c.PrivateKey != "" }