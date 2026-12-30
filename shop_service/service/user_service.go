package service

import (
	"context"
	"fiber-app/dto"
)

type IUserService interface {
	RequestOTP(ctx context.Context, number string) (int, error)
	VerifyOTP(ctx context.Context, number, code string, remember bool) (string, error)
	AdminLogin(ctx context.Context, login dto.LoginDto) (string, error)
	ForgotPassword(ctx context.Context, number string) error
	ResetPassword(ctx context.Context, number, code, password string) error
	CreateAdminUser(ctx context.Context, login dto.LoginDto) error
}