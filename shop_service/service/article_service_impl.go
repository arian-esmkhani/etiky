package service

import (
	"context"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"mime/multipart"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2/log"
)

type articleService struct {
	repo repo.IArticleRepo
}

func NewArticleService(repo repo.IArticleRepo) IArticleService {
	return &articleService{repo: repo}
}

const articlePageSize uint64 = 15

func (s *articleService) UploadImage(file *multipart.FileHeader) (string, error) {
	path, err := helper.SaveImage(file)
	if err != nil {
		log.Errorf("Failed to upload article image %s: %v", file.Filename, err)
	}
	return path, err
}

func (s *articleService) CreateArticle(ctx context.Context, authorId uint64, req dto.ArticleReq) (uint64, error) {
	normalizeArticle(&req)
	id, err := s.repo.Create(ctx, authorId, req)
	if err != nil {
		log.Errorf("Failed to create article (slug: %s): %v", req.Slug, err)
		return 0, err
	}
	return id, nil
}

func (s *articleService) UpdateArticle(ctx context.Context, id uint64, req dto.ArticleReq) error {
	old, err := s.repo.FindByID(ctx, id)
	if err != nil {
		log.Errorf("Failed to load article %d for update: %v", id, err)
		return err
	}

	normalizeArticle(&req)
	if err := s.repo.Update(ctx, id, req); err != nil {
		log.Errorf("Failed to update article %d: %v", id, err)
		return err
	}

	// Remove images no longer referenced by the article
	keep := requestImages(req)
	for _, img := range articleImages(old) {
		if !keep[img] {
			helper.DeleteImage(img)
		}
	}
	return nil
}

func (s *articleService) SoftDeleteArticle(ctx context.Context, id uint64) error {
	if err := s.repo.SoftDelete(ctx, id); err != nil {
		log.Errorf("Failed to soft delete article %d: %v", id, err)
		return err
	}
	return nil
}

func (s *articleService) RestoreArticle(ctx context.Context, id uint64) error {
	if err := s.repo.Restore(ctx, id); err != nil {
		log.Errorf("Failed to restore article %d: %v", id, err)
		return err
	}
	return nil
}

func (s *articleService) HardDeleteArticle(ctx context.Context, id uint64) error {
	old, err := s.repo.FindByID(ctx, id)
	if err != nil {
		log.Errorf("Failed to load article %d for hard delete: %v", id, err)
		return err
	}

	if err := s.repo.HardDelete(ctx, id); err != nil {
		log.Errorf("Failed to hard delete article %d: %v", id, err)
		return err
	}

	for _, img := range articleImages(old) {
		helper.DeleteImage(img)
	}
	return nil
}

func (s *articleService) GetArticleByID(ctx context.Context, id uint64) (*dto.ArticleDto, error) {
	article, err := s.repo.FindByID(ctx, id)
	if err != nil {
		log.Errorf("Failed to get article %d: %v", id, err)
		return nil, err
	}
	return article, nil
}

func (s *articleService) ListArticles(ctx context.Context, f dto.ArticleListFilter) (dto.ArticleListRes, error) {
	f.Query = strings.TrimSpace(f.Query)
	offset := uint64(f.Page) * articlePageSize

	items, total, err := s.repo.List(ctx, f, articlePageSize, offset)
	if err != nil {
		log.Errorf("Failed to list articles (filter: %+v): %v", f, err)
		return dto.ArticleListRes{}, err
	}

	return dto.ArticleListRes{
		Articles: items,
		HasNext:  offset+uint64(len(items)) < total,
	}, nil
}

// ==================== Helpers =====================

func normalizeArticle(r *dto.ArticleReq) {
	r.Title = strings.TrimSpace(r.Title)
	r.Slug = strings.TrimSpace(r.Slug)
	if r.PublishedAt == nil {
		now := time.Now()
		r.PublishedAt = &now
	}
	// Section order follows array position
	for i := range r.Contents {
		r.Contents[i].Order = uint8(i + 1)
	}
}

func articleImages(a *dto.ArticleDto) []string {
	images := []string{a.ImgUrl, a.OGImage}
	for _, c := range a.Content {
		if c.ContentImgUrl != nil {
			images = append(images, *c.ContentImgUrl)
		}
	}
	return images
}

func requestImages(r dto.ArticleReq) map[string]bool {
	set := map[string]bool{r.ImgUrl: true, r.OGImage: true}
	for _, c := range r.Contents {
		set[c.ImgUrl] = true
	}
	return set
}