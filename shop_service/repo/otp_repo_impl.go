package repo

import (
	"context"

	"github.com/jackc/pgx/v5/pgxpool"
)

type otpRepo struct{ db *pgxpool.Pool }

func NewOTPRepo(db *pgxpool.Pool) IOTPRepo { return &otpRepo{db: db} }

func (r *otpRepo) Reserve(ctx context.Context, number, purpose, hash string) (int, error) {
	tag, err := r.db.Exec(ctx, `
		INSERT INTO otp_codes (number, purpose, code_hash, expires_at)
		VALUES ($1, $2, $3, NOW() + INTERVAL '2 minutes')
		ON CONFLICT (number, purpose) DO UPDATE
		SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at,
			sent_at = NOW(), attempts = 0
		WHERE otp_codes.sent_at <= NOW() - INTERVAL '2 minutes'
	`, number, purpose, hash)
	if err != nil || tag.RowsAffected() > 0 {
		return 0, err
	}
	var wait int
	err = r.db.QueryRow(ctx, `
		SELECT GREATEST(1, CEIL(EXTRACT(EPOCH FROM (expires_at - NOW()))))::int
		FROM otp_codes WHERE number = $1 AND purpose = $2
	`, number, purpose).Scan(&wait)
	return wait, err
}

// Consume allows 5 attempts per code and each code works only once.
func (r *otpRepo) Consume(ctx context.Context, number, purpose, hash string) (bool, error) {
	tag, err := r.db.Exec(ctx, `
		UPDATE otp_codes SET attempts = attempts + 1
		WHERE number = $1 AND purpose = $2 AND expires_at > NOW() AND attempts < 5
	`, number, purpose)
	if err != nil || tag.RowsAffected() == 0 {
		return false, err
	}
	tag, err = r.db.Exec(ctx,
		`DELETE FROM otp_codes WHERE number = $1 AND purpose = $2 AND code_hash = $3`,
		number, purpose, hash)
	return tag.RowsAffected() == 1, err
}

func (r *otpRepo) Delete(ctx context.Context, number, purpose string) error {
	_, err := r.db.Exec(ctx, `DELETE FROM otp_codes WHERE number = $1 AND purpose = $2`, number, purpose)
	return err
}