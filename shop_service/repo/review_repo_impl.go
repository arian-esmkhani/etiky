package repo

import (
	"context"
	"errors"
	"fiber-app/dto"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const reviewPageSize = 15

// $1 = user, $2 = product: paid order exists and no review yet
const canReviewSQL = `
	EXISTS (SELECT 1 FROM orders o JOIN order_items i ON i.order_id = o.id
		WHERE o.user_id = $1::bigint AND i.product_id = $2::bigint
		AND o.status IN ('paid', 'preparing', 'shipped', 'delivered'))
	AND NOT EXISTS (SELECT 1 FROM reviews
		WHERE user_id = $1::bigint AND product_id = $2::bigint AND NOT is_store)`

type reviewRepo struct{ db *pgxpool.Pool }

func NewReviewRepo(db *pgxpool.Pool) IReviewRepo { return &reviewRepo{db: db} }

func (r *reviewRepo) ForProduct(ctx context.Context, productID uint64) (res dto.ProductReviews, err error) {
	err = r.db.QueryRow(ctx, `SELECT body FROM review_summaries WHERE product_id = $1`,
		productID).Scan(&res.Summary)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return
	}
	rows, err := r.db.Query(ctx, `
		SELECT r.id,
			CASE WHEN r.is_store THEN 'ای تی کی'
				ELSE left(u.number, 4) || '*****' || right(u.number, 2) END,
			r.is_store, r.body, r.created_at
		FROM reviews r JOIN users u ON u.id = r.user_id
		WHERE r.product_id = $1 AND r.approved
		ORDER BY r.created_at DESC LIMIT 20
	`, productID)
	if err != nil {
		return
	}
	res.Reviews, err = pgx.CollectRows(rows, pgx.RowToStructByPos[dto.Review])
	return
}

func (r *reviewRepo) CanReview(ctx context.Context, userId, productID uint64) (ok bool, err error) {
	err = r.db.QueryRow(ctx, `SELECT `+canReviewSQL, userId, productID).Scan(&ok)
	return
}

// affected turns "no row changed" into the given error.
func (r *reviewRepo) affected(ctx context.Context, none error, query string, args ...any) error {
	tag, err := r.db.Exec(ctx, query, args...)
	if err == nil && tag.RowsAffected() == 0 {
		return none
	}
	return err
}

func (r *reviewRepo) Create(ctx context.Context, userId, productID uint64, body string) error {
	return r.affected(ctx, ErrReviewNotAllowed, `
		INSERT INTO reviews (user_id, product_id, body)
		SELECT $1::bigint, $2::bigint, $3::text WHERE `+canReviewSQL+`
		ON CONFLICT DO NOTHING
	`, userId, productID, body)
}

func (r *reviewRepo) CreateStore(ctx context.Context, adminId, productID uint64, body string) error {
	return r.affected(ctx, ErrReviewNotFound, `
		INSERT INTO reviews (user_id, product_id, body, is_store, approved)
		SELECT $1::bigint, id, $3::text, TRUE, TRUE FROM products WHERE id = $2
	`, adminId, productID, body)
}

// SaveSummary with an empty body removes the summary.
func (r *reviewRepo) SaveSummary(ctx context.Context, productID uint64, body string) error {
	if body == "" {
		_, err := r.db.Exec(ctx, `DELETE FROM review_summaries WHERE product_id = $1`, productID)
		return err
	}
	return r.affected(ctx, ErrReviewNotFound, `
		INSERT INTO review_summaries (product_id, body)
		SELECT id, $2::text FROM products WHERE id = $1
		ON CONFLICT (product_id) DO UPDATE SET body = EXCLUDED.body, updated_at = NOW()
	`, productID, body)
}

func (r *reviewRepo) List(ctx context.Context, pending bool, page uint8) (res dto.AdminReviewList, err error) {
	rows, err := r.db.Query(ctx, `
		SELECT r.id, p.id, p.name, u.number, r.is_store, r.body, r.approved, r.created_at
		FROM reviews r
		JOIN users u ON u.id = r.user_id
		JOIN products p ON p.id = r.product_id
		WHERE NOT $1::boolean OR NOT r.approved
		ORDER BY r.created_at DESC, r.id DESC
		LIMIT $2 OFFSET $3
	`, pending, reviewPageSize+1, int(page)*reviewPageSize)
	if err != nil {
		return
	}
	res.Reviews, err = pgx.CollectRows(rows, pgx.RowToStructByPos[dto.AdminReview])
	if len(res.Reviews) > reviewPageSize {
		res.Reviews, res.HasNext = res.Reviews[:reviewPageSize], true
	}
	return
}

func (r *reviewRepo) Approve(ctx context.Context, id uint64) error {
	return r.affected(ctx, ErrReviewNotFound, `UPDATE reviews SET approved = TRUE WHERE id = $1`, id)
}

func (r *reviewRepo) Delete(ctx context.Context, id uint64) error {
	return r.affected(ctx, ErrReviewNotFound, `DELETE FROM reviews WHERE id = $1`, id)
}