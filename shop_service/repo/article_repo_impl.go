package repo

import (
	"context"
	"errors"
	"fiber-app/dto"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

type articleRepo struct {
	db *pgxpool.Pool
}

func NewArticleRepo(db *pgxpool.Pool) IArticleRepo {
	return &articleRepo{db: db}
}

var (
	ErrArticleNotFound = errors.New("article not found")
	ErrSlugExists      = errors.New("slug already exists")
)

const pgUniqueViolation = "23505"

// Editable columns shared by insert/update (order must match articleArgs)
var articleColumns = []string{
	"title", "description", "status", "img_url", "video_url", "tags",
	"slug", "meta_title", "meta_description", "meta_robots", "canonical_mode", "canonical_url",
	"breadcrumb_title", "breadcrumb_parent", "breadcrumb_url", "schema_type",
	"og_title", "og_description", "og_image", "published_at",
}

var contentColumns = []string{
	"article_id", "title", "title_tag", "paragraph", "paragraph_tag", "new_line", "paragraph_link", "img_url", "order",
}

var insertArticleQuery, updateArticleQuery = buildArticleQueries()

func buildArticleQueries() (string, string) {
	n := len(articleColumns)
	placeholders := make([]string, n)
	sets := make([]string, n)
	for i, col := range articleColumns {
		placeholders[i] = fmt.Sprintf("$%d", i+1)
		sets[i] = fmt.Sprintf("%s = $%d", col, i+1)
	}

	insert := fmt.Sprintf(`INSERT INTO articles (%s, author_id) VALUES (%s, $%d) RETURNING id`,
		strings.Join(articleColumns, ", "), strings.Join(placeholders, ", "), n+1)
	update := fmt.Sprintf(`UPDATE articles SET %s, updated_at = NOW() WHERE id = $%d AND deleted_at IS NULL`,
		strings.Join(sets, ", "), n+1)
	return insert, update
}

func articleArgs(a dto.ArticleReq) []any {
	return []any{
		a.Title, a.Description, a.Status, nullIfEmpty(a.ImgUrl), nullIfEmpty(a.VideoUrl), a.Tags,
		a.Slug, a.MetaTitle, a.MetaDescription, a.MetaRobots, a.CanonicalMode, a.CanonicalUrl,
		a.BreadcrumbTitle, a.BreadcrumbParent, a.BreadcrumbUrl, a.SchemaType,
		nullIfEmpty(a.OGTitle), nullIfEmpty(a.OGDescription), nullIfEmpty(a.OGImage), a.PublishedAt,
	}
}

func nullIfEmpty(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

func mapArticleErr(err error) error {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == pgUniqueViolation {
		return ErrSlugExists
	}
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrArticleNotFound
	}
	return err
}

func insertContents(ctx context.Context, tx pgx.Tx, articleId uint64, contents []dto.ArticleContentReq) error {
	if len(contents) == 0 {
		return nil
	}

	rows := make([][]any, len(contents))
	for i, c := range contents {
		rows[i] = []any{int64(articleId), c.Title, c.TitleTag, c.Paragraph,
			c.ParagraphTag, c.NewLine, c.ParagraphLink, c.ImgUrl, int16(c.Order)}
	}

	if _, err := tx.CopyFrom(ctx, pgx.Identifier{"contents"}, contentColumns, pgx.CopyFromRows(rows)); err != nil {
		return fmt.Errorf("failed to insert article contents: %w", err)
	}
	return nil
}

func (r *articleRepo) Create(ctx context.Context, authorId uint64, a dto.ArticleReq) (uint64, error) {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return 0, fmt.Errorf("failed to begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	var id uint64
	args := append(articleArgs(a), authorId)
	if err := tx.QueryRow(ctx, insertArticleQuery, args...).Scan(&id); err != nil {
		return 0, fmt.Errorf("failed to create article: %w", mapArticleErr(err))
	}

	if err := insertContents(ctx, tx, id, a.Contents); err != nil {
		return 0, err
	}

	if err := tx.Commit(ctx); err != nil {
		return 0, fmt.Errorf("failed to commit article: %w", err)
	}
	return id, nil
}

// Update replaces article fields and all of its contents atomically.
func (r *articleRepo) Update(ctx context.Context, id uint64, a dto.ArticleReq) error {
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return fmt.Errorf("failed to begin tx: %w", err)
	}
	defer tx.Rollback(ctx)

	args := append(articleArgs(a), id)
	tag, err := tx.Exec(ctx, updateArticleQuery, args...)
	if err != nil {
		return fmt.Errorf("failed to update article %d: %w", id, mapArticleErr(err))
	}
	if tag.RowsAffected() == 0 {
		return ErrArticleNotFound
	}

	if _, err := tx.Exec(ctx, `DELETE FROM contents WHERE article_id = $1`, id); err != nil {
		return fmt.Errorf("failed to clear contents of article %d: %w", id, err)
	}

	if err := insertContents(ctx, tx, id, a.Contents); err != nil {
		return err
	}

	if err := tx.Commit(ctx); err != nil {
		return fmt.Errorf("failed to commit article %d: %w", id, err)
	}
	return nil
}

func (r *articleRepo) execAffecting(ctx context.Context, query string, id uint64) error {
	tag, err := r.db.Exec(ctx, query, id)
	if err != nil {
		return fmt.Errorf("article %d: %w", id, err)
	}
	if tag.RowsAffected() == 0 {
		return ErrArticleNotFound
	}
	return nil
}

func (r *articleRepo) SoftDelete(ctx context.Context, id uint64) error {
	return r.execAffecting(ctx,
		`UPDATE articles SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL`, id)
}

func (r *articleRepo) Restore(ctx context.Context, id uint64) error {
	return r.execAffecting(ctx,
		`UPDATE articles SET deleted_at = NULL WHERE id = $1 AND deleted_at IS NOT NULL`, id)
}

// HardDelete removes the article; contents are removed by ON DELETE CASCADE.
func (r *articleRepo) HardDelete(ctx context.Context, id uint64) error {
	return r.execAffecting(ctx, `DELETE FROM articles WHERE id = $1`, id)
}

func (r *articleRepo) FindByID(ctx context.Context, id uint64) (*dto.ArticleDto, error) {
	a := &dto.ArticleDto{}
	err := r.db.QueryRow(ctx, `
		SELECT id, title, description, views_count, author_id, status,
			COALESCE(img_url, ''), COALESCE(video_url, ''), COALESCE(tags, ARRAY[]::text[]),
			slug, meta_title, meta_description, meta_robots, canonical_mode, canonical_url,
			breadcrumb_title, breadcrumb_parent, breadcrumb_url, schema_type,
			COALESCE(og_title, ''), COALESCE(og_description, ''), COALESCE(og_image, ''),
			published_at, updated_at, deleted_at
		FROM articles WHERE id = $1
	`, id).Scan(
		&a.ID, &a.Title, &a.Description, &a.ViewsCount, &a.AuthorID, &a.Status,
		&a.ImgUrl, &a.VideoUrl, &a.Tags,
		&a.Slug, &a.MetaTitle, &a.MetaDescription, &a.MetaRobots, &a.CanonicalMode, &a.CanonicalUrl,
		&a.BreadcrumbTitle, &a.BreadcrumbParent, &a.BreadcrumbUrl, &a.SchemaType,
		&a.OGTitle, &a.OGDescription, &a.OGImage,
		&a.PublishedAt, &a.UpdatedAt, &a.DeletedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to find article %d: %w", id, mapArticleErr(err))
	}

	rows, err := r.db.Query(ctx, `
		SELECT title, title_tag,
			COALESCE(paragraph, ARRAY[]::text[]), COALESCE(paragraph_tag, ARRAY[]::text[]),
			COALESCE(new_line, ARRAY[]::boolean[]), COALESCE(paragraph_link, ARRAY[]::text[]),
			img_url, "order"
		FROM contents WHERE article_id = $1 ORDER BY "order" ASC
	`, id)
	if err != nil {
		return nil, fmt.Errorf("failed to query contents of article %d: %w", id, err)
	}
	defer rows.Close()

	a.Content = make([]dto.ContentDto, 0)
	for rows.Next() {
		var c dto.ContentDto
		var img string
		if err := rows.Scan(&c.ContentTitle, &c.TitleTag, &c.Paragraph,
			&c.ParagraphTag, &c.NewLine, &c.ParagraphLink, &img, &c.Order); err != nil {
			return nil, fmt.Errorf("failed to scan content of article %d: %w", id, err)
		}
		if img != "" {
			c.ContentImgUrl = &img
		}
		a.Content = append(a.Content, c)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("contents rows error for article %d: %w", id, err)
	}
	return a, nil
}

func (r *articleRepo) List(ctx context.Context, f dto.ArticleListFilter,
	limit, offset uint64) ([]dto.ArticleSummaryDto, uint64, error) {

	where := []string{}
	args := []any{}

	switch f.State {
	case "deleted":
		where = append(where, "deleted_at IS NOT NULL")
	case "draft", "published":
		args = append(args, f.State)
		where = append(where, fmt.Sprintf("deleted_at IS NULL AND status = $%d", len(args)))
	default:
		where = append(where, "deleted_at IS NULL")
	}

	if f.Query != "" {
		args = append(args, "%"+f.Query+"%")
		where = append(where, fmt.Sprintf("(title ILIKE $%d OR slug ILIKE $%d)", len(args), len(args)))
	}

	cond := strings.Join(where, " AND ")

	var total uint64
	if err := r.db.QueryRow(ctx, "SELECT count(*) FROM articles WHERE "+cond, args...).Scan(&total); err != nil {
		return nil, 0, fmt.Errorf("failed to count articles: %w", err)
	}

	query := fmt.Sprintf(`
		SELECT id, title, slug, status, views_count, published_at, deleted_at
		FROM articles WHERE %s
		ORDER BY COALESCE(updated_at, created_at) DESC
		LIMIT $%d OFFSET $%d
	`, cond, len(args)+1, len(args)+2)

	rows, err := r.db.Query(ctx, query, append(args, limit, offset)...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to list articles: %w", err)
	}
	defer rows.Close()

	items := make([]dto.ArticleSummaryDto, 0, limit)
	for rows.Next() {
		var s dto.ArticleSummaryDto
		if err := rows.Scan(&s.ID, &s.Title, &s.Slug, &s.Status,
			&s.ViewsCount, &s.PublishedAt, &s.DeletedAt); err != nil {
			return nil, 0, fmt.Errorf("failed to scan article summary: %w", err)
		}
		items = append(items, s)
	}

	if err := rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("article list rows error: %w", err)
	}
	return items, total, nil
}