package service

import (
	"context"
	"errors"
	"fiber-app/helper"
	"fiber-app/repo"
)

const (
	OTPSeconds   = 120
	purposeLogin = "login"
	purposeReset = "reset"
)

var (
	ErrOTPCooldown = errors.New("code already sent")
	ErrInvalidOTP  = errors.New("invalid or expired code")
)

type OTPService struct {
	repo   repo.IOTPRepo
	sms    *helper.Asanak
	secret []byte
}

func NewOTPService(repo repo.IOTPRepo, sms *helper.Asanak, secret []byte) *OTPService {
	return &OTPService{repo: repo, sms: sms, secret: secret}
}

// Send returns the seconds left until a new code can be requested.
func (s *OTPService) Send(ctx context.Context, number, purpose string) (int, error) {
	code, err := helper.GenerateOTP()
	if err != nil {
		return 0, err
	}
	wait, err := s.repo.Reserve(ctx, number, purpose, helper.HashOTP(s.secret, number, code))
	if err != nil {
		return 0, err
	}
	if wait > 0 {
		return wait, ErrOTPCooldown
	}
	if err := s.sms.SendOTP(ctx, number, code); err != nil {
		_ = s.repo.Delete(context.Background(), number, purpose) // allow retry
		return 0, err
	}
	return OTPSeconds, nil
}

func (s *OTPService) Verify(ctx context.Context, number, purpose, code string) error {
	ok, err := s.repo.Consume(ctx, number, purpose, helper.HashOTP(s.secret, number, code))
	if err == nil && !ok {
		return ErrInvalidOTP
	}
	return err
}