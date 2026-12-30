package repo

import (
	"context"
	"errors"
)

var (
	ErrUserNotFound = errors.New("user not found")
	ErrUserExists   = errors.New("admin already exists")
)

type IUserRepo interface {
	FindOrCreate(ctx context.Context, number string) (id uint64, active bool, err error)
	FindUserByNumber(ctx context.Context, number string) (id uint64, password, role string, err error)
	CreateAdminUser(ctx context.Context, number, password string) error
	UpdateAdminPassword(ctx context.Context, number, password string) error
}