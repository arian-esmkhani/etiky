package service

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
)

var ErrBadCredentials = errors.New("invalid number or password")

type UserService struct {
	user repo.IUserRepo
	otp  *OTPService
	jwt  *helper.JWT
}

func NewUserService(user repo.IUserRepo, otp *OTPService, jwt *helper.JWT) IUserService {
	return &UserService{user: user, otp: otp, jwt: jwt}
}

func (s *UserService) RequestOTP(ctx context.Context, number string) (int, error) {
	
	return s.otp.Send(ctx, number, purposeLogin)
}

// VerifyOTP always issues a customer token: admin access requires the password.
func (s *UserService) VerifyOTP(ctx context.Context, number, code string, remember bool) (string, error) {
	if err := s.otp.Verify(ctx, number, purposeLogin, code); err != nil {
		return "", err
	}
	id, active, err := s.user.FindOrCreate(ctx, number)
	if err != nil {
		return "", err
	}
	if !active {
		return "", ErrBadCredentials
	}
	ttl := helper.SessionTTL
	if remember {
		ttl = helper.RememberTTL
	}
	return s.jwt.GenerateAccessToken(id, "customer", ttl)
}

func (s *UserService) AdminLogin(ctx context.Context, login dto.LoginDto) (string, error) {
	id, hash, role, err := s.user.FindUserByNumber(ctx, login.Number)
	if errors.Is(err, repo.ErrUserNotFound) {
		return "", ErrBadCredentials
	}
	if err != nil {
		return "", err
	}
	if role != "admin" || helper.ComparePassword(hash, login.Password) != nil {
		return "", ErrBadCredentials
	}
	return s.jwt.GenerateAccessToken(id, role, helper.SessionTTL)
}

// ForgotPassword answers the same way for every number, so admins cannot be discovered.
func (s *UserService) ForgotPassword(ctx context.Context, number string) error {
	_, _, role, err := s.user.FindUserByNumber(ctx, number)
	if errors.Is(err, repo.ErrUserNotFound) || (err == nil && role != "admin") {
		return nil
	}
	if err != nil {
		return err
	}
	if _, err := s.otp.Send(ctx, number, purposeReset); err != nil && !errors.Is(err, ErrOTPCooldown) {
		return err
	}
	return nil
}

func (s *UserService) ResetPassword(ctx context.Context, number, code, password string) error {
	if err := s.otp.Verify(ctx, number, purposeReset, code); err != nil {
		return err
	}
	hash, err := helper.HashPassword(password)
	if err != nil {
		return err
	}
	return s.user.UpdateAdminPassword(ctx, number, hash)
}

func (s *UserService) CreateAdminUser(ctx context.Context, login dto.LoginDto) error {
	hash, err := helper.HashPassword(login.Password)
	if err != nil {
		return err
	}
	return s.user.CreateAdminUser(ctx, login.Number, hash)
}