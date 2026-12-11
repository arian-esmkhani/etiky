package repo

import (
	"context"
	"fiber-app/dto"
)

// IArticleRepo provides data access for admin article management.
type IArticleRepo interface {
	Create(ctx context.Context, authorId uint64, a dto.ArticleReq) (uint64, error)
	Update(ctx context.Context, id uint64, a dto.ArticleReq) error
	SoftDelete(ctx context.Context, id uint64) error
	Restore(ctx context.Context, id uint64) error
	HardDelete(ctx context.Context, id uint64) error
	// FindByID returns the article including drafts and soft-deleted ones.
	FindByID(ctx context.Context, id uint64) (*dto.ArticleDto, error)
	List(ctx context.Context, f dto.ArticleListFilter, limit, offset uint64) ([]dto.ArticleSummaryDto, uint64, error)
}