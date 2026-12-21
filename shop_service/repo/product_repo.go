package repo

import (
	"context"
	"fiber-app/dto"
)

// IProductRepo provides data access methods for product management operations.
type IProductRepo interface {
	Create(ctx context.Context, product dto.NewProductDto) error
	Update(ctx context.Context, id uint64, product dto.NewProductDto) error
	SoftDelete(ctx context.Context, id uint64) error
	HardDelete(ctx context.Context, id uint64) error
	Restore(ctx context.Context, id uint64) error
	FindByID(ctx context.Context, id uint64) (*dto.ProductDto, error)
	FindByIDAdmin(ctx context.Context, id uint64) (*dto.AdminProductDetail, error)
	GetProductImages(ctx context.Context, id uint64) (string, []string, error)
	UpdateGallery(ctx context.Context, id uint64, images []string) error
	Search(ctx context.Context, q, state string, page uint8) (dto.AdminProductList, error)
	FindVariants(ctx context.Context, modelCode string) ([]dto.VariantDto, error)
	UpdateShippedImages(ctx context.Context, id uint64, images []string) error
	BulkUpdatePrices(ctx context.Context, req dto.PriceChangeReq) (int64, error)
	QuickUpdate(ctx context.Context, id uint64, req dto.QuickEditReq) error
}