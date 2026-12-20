package service

import (
	"context"
	"fiber-app/dto"
	"fiber-app/repo"

	"github.com/gofiber/fiber/v2/log"
)

type wishlistService struct {
	repo repo.IWishlistRepo
}

func NewWishlistService(repo repo.IWishlistRepo) IWishlistService {
	return &wishlistService{repo: repo}
}

func (s *wishlistService) Add(ctx context.Context, userId, productID uint64) error {
	if err := s.repo.Add(ctx, userId, productID); err != nil {
		log.Errorf("Failed to add to wishlist: user_id=%d, product_id=%d, error=%v", userId, productID, err)
		return err
	}
	return nil
}

func (s *wishlistService) Remove(ctx context.Context, userId, productID uint64) error {
	if err := s.repo.Remove(ctx, userId, productID); err != nil {
		log.Errorf("Failed to remove from wishlist: user_id=%d, product_id=%d, error=%v", userId, productID, err)
		return err
	}
	return nil
}

func (s *wishlistService) Exists(ctx context.Context, userId, productID uint64) (bool, error) {
	exists, err := s.repo.Exists(ctx, userId, productID)
	if err != nil {
		log.Errorf("Failed to check wishlist: user_id=%d, product_id=%d, error=%v", userId, productID, err)
		return false, err
	}
	return exists, nil
}

func (s *wishlistService) List(ctx context.Context, userId uint64, page uint8) (dto.PreviewProductRes, error) {
	res, err := s.repo.List(ctx, userId, page)
	if err != nil {
		log.Errorf("Failed to list wishlist: user_id=%d, page=%d, error=%v", userId, page, err)
		return dto.PreviewProductRes{}, err
	}
	return res, nil
}