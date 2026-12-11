package service

import (
	"context"
	"fiber-app/dto"
	"mime/multipart"
)

// IArticleService provides admin article management.
type IArticleService interface {
	UploadImage(file *multipart.FileHeader) (string, error)
	CreateArticle(ctx context.Context, authorId uint64, req dto.ArticleReq) (uint64, error)
	UpdateArticle(ctx context.Context, id uint64, req dto.ArticleReq) error
	SoftDeleteArticle(ctx context.Context, id uint64) error
	RestoreArticle(ctx context.Context, id uint64) error
	HardDeleteArticle(ctx context.Context, id uint64) error
	GetArticleByID(ctx context.Context, id uint64) (*dto.ArticleDto, error)
	ListArticles(ctx context.Context, f dto.ArticleListFilter) (dto.ArticleListRes, error)
}