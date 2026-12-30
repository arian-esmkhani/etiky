package repo

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type UserRepo struct{ db *pgxpool.Pool }

func NewUserRepo(db *pgxpool.Pool) IUserRepo { return &UserRepo{db: db} }

func (r *UserRepo) FindOrCreate(ctx context.Context, number string) (id uint64, active bool, err error) {
	err = r.db.QueryRow(ctx, `
		INSERT INTO users (number) VALUES ($1)
		ON CONFLICT (number) DO UPDATE SET number = EXCLUDED.number
		RETURNING id, status AND deleted_at IS NULL
	`, number).Scan(&id, &active)
	return
}

func (r *UserRepo) FindUserByNumber(ctx context.Context, number string) (id uint64, password, role string, err error) {
	err = r.db.QueryRow(ctx, `
		SELECT id, COALESCE(password, ''), role::text FROM users
		WHERE number = $1 AND status AND deleted_at IS NULL
	`, number).Scan(&id, &password, &role)
	if errors.Is(err, pgx.ErrNoRows) {
		err = ErrUserNotFound
	}
	return
}

// CreateAdminUser also promotes an existing customer.
func (r *UserRepo) CreateAdminUser(ctx context.Context, number, password string) error {
	tag, err := r.db.Exec(ctx, `
		INSERT INTO users (number, password, role) VALUES ($1, $2, 'admin')
		ON CONFLICT (number) DO UPDATE
		SET password = EXCLUDED.password, role = 'admin', updated_at = NOW()
		WHERE users.role <> 'admin'
	`, number, password)
	if err == nil && tag.RowsAffected() == 0 {
		return ErrUserExists
	}
	return err
}

func (r *UserRepo) UpdateAdminPassword(ctx context.Context, number, password string) error {
	_, err := r.db.Exec(ctx, `
		UPDATE users SET password = $2, updated_at = NOW()
		WHERE number = $1 AND role = 'admin' AND deleted_at IS NULL
	`, number, password)
	return err
}