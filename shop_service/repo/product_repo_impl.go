package repo

import (
	"context"
	"database/sql"
	"errors"
	"fiber-app/dto"
	"fmt"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2/log"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type productRepo struct {
	db *pgxpool.Pool
}

func NewProductRepo(db *pgxpool.Pool) IProductRepo {
	return &productRepo{db: db}
}

var errProductNotFound error = errors.New("Product not found or already deleted")

var ErrProductNotFound = errProductNotFound

// Keep in sync with lowStockThreshold in the dashboard service
const lowStockLimit = 5

const adminProductPageSize = 15

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

const maxProductPrice int64 = 999_999_999

// Search matches id, name, mark, tags and features. Out of stock products are included.
// state: "" (all), "active", "deleted".
func (r *productRepo) Search(ctx context.Context, q, state string, page uint8) (dto.AdminProductList, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, name, image_url, mark, price, COALESCE(discount, 0),
			(price * (100 - COALESCE(discount, 0)) / 100)::BIGINT, COALESCE(count, 0),
			deleted_at IS NOT NULL
		FROM products
		WHERE ($5 = '' OR (deleted_at IS NOT NULL) = ($5 = 'deleted'))
			AND ($5 <> 'low' OR COALESCE(count, 0) <= $6)
			AND ($1 = '' OR id::text = $1
				OR name ILIKE '%' || $2 || '%'
				OR mark ILIKE '%' || $2 || '%'
				OR EXISTS (SELECT 1 FROM unnest(tags) AS t WHERE t ILIKE '%' || $2 || '%')
				OR EXISTS (SELECT 1 FROM unnest(features) AS f WHERE f ILIKE '%' || $2 || '%'))
		ORDER BY CASE WHEN $5 = 'low' THEN COALESCE(count, 0) END ASC, id DESC
		LIMIT $3 OFFSET $4
	`, q, likeEscaper.Replace(q), adminProductPageSize+1, int(page)*adminProductPageSize, state, lowStockLimit)
	if err != nil {
		return dto.AdminProductList{}, fmt.Errorf("failed to search products: %w", err)
	}

	products, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.AdminProductSummary])
	if err != nil {
		return dto.AdminProductList{}, fmt.Errorf("failed to scan products: %w", err)
	}

	hasNext := len(products) > adminProductPageSize
	if hasNext {
		products = products[:adminProductPageSize]
	}
	return dto.AdminProductList{Products: products, HasNext: hasNext}, nil
}

func (r *productRepo) Create(ctx context.Context, product dto.NewProductDto) error {
	query := `
		INSERT INTO products (
			name, 
			description, 
			image_url, 
			mark, 
			price, 
			discount, 
			sales_count, 
			count, 
			images, 
			features, 
			tags,
			created_at,
			model_code,
			variant
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
		) RETURNING id, created_at
	`

	var id uint64
	var createdAt time.Time

	err := r.db.QueryRow(
		ctx,
		query,
		product.Name,
		product.Description,
		product.ImageUrl,
		product.Mark,
		product.Price,
		product.Discount,
		product.SalesCount,
		product.Count,
		product.Images,
		product.Features,
		product.Tags,
		time.Now(),
		nullIfEmpty(product.ModelCode),
		nullIfEmpty(product.Variant),
	).Scan(&id, &createdAt)

	if err != nil {
		return fmt.Errorf("Failed to create product: %v", err)
	}

	log.Infof("Product created successfully - ID: %d, Name: %s, CreatedAt: %s",
		id,
		product.Name,
		createdAt.Format("2006-01-02 15:04:05"),
	)
	return nil
}

func (r *productRepo) Update(ctx context.Context, id uint64, product dto.NewProductDto) error {
	query := `
		UPDATE products 
		SET 
			name = COALESCE($1, name),
			description = COALESCE($2, description),
			image_url = COALESCE($3, image_url),
			mark = COALESCE($4, mark),
			price = COALESCE($5, price),
			discount = COALESCE($6, discount),
			sales_count = COALESCE($7, sales_count),
			count = COALESCE($8, count),
			images = COALESCE($9, images),
			features = COALESCE($10, features),
			tags = COALESCE($11, tags),
			updated_at = $12,
			model_code = $14,
			variant = $15
		WHERE id = $13 AND deleted_at IS NULL
		RETURNING id, updated_at
	`

	var updatedId uint64
	var updatedAt time.Time

	err := r.db.QueryRow(
		ctx,
		query,
		product.Name,
		product.Description,
		product.ImageUrl,
		product.Mark,
		product.Price,
		product.Discount,
		product.SalesCount,
		product.Count,
		product.Images,
		product.Features,
		product.Tags,
		time.Now(),
		id,
		nullIfEmpty(product.ModelCode),
		nullIfEmpty(product.Variant),
	).Scan(&updatedId, &updatedAt)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			log.Warnf("Product not found or already deleted - ID: %d", id)
			return errProductNotFound
		}
		return fmt.Errorf("Failed to update product (ID: %d): %v", id, err)
	}

	log.Infof("Product updated successfully - ID: %d, UpdatedAt: %s",
		updatedId,
		updatedAt.Format("2006-01-02 15:04:05"),
	)
	return nil
}

// SoftDelete hides the product and releases its cart reservations.
func (r *productRepo) SoftDelete(ctx context.Context, id uint64) error {
	err := pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		if err := lockProduct(ctx, tx, id); err != nil {
			return err
		}

		tag, err := tx.Exec(ctx,
			`UPDATE products SET deleted_at = $1 WHERE id = $2 AND deleted_at IS NULL`, time.Now(), id)
		if err != nil {
			return fmt.Errorf("Failed to soft delete product (ID: %d): %w", id, err)
		}
		if tag.RowsAffected() == 0 {
			return errProductNotFound
		}

		_, err = tx.Exec(ctx, `
			WITH removed AS (
				DELETE FROM carts WHERE product_id = $1 RETURNING quantity
			)
			UPDATE products SET count = count + COALESCE((SELECT SUM(quantity) FROM removed), 0)
			WHERE id = $1
		`, id)
		if err != nil {
			return fmt.Errorf("Failed to release reservations (ID: %d): %w", id, err)
		}
		return nil
	})
	if err != nil {
		return err
	}

	log.Infof("Product soft deleted successfully - ID: %d", id)
	return nil
}

func (r *productRepo) HardDelete(ctx context.Context, id uint64) error {
	query := `
		DELETE FROM products 
		WHERE id = $1
		RETURNING id, name
	`

	var deletedId uint64
	var deletedName string

	err := r.db.QueryRow(
		ctx,
		query,
		id,
	).Scan(&deletedId, &deletedName)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			log.Warnf("Product not found - ID: %d", id)
			return errProductNotFound
		}
		return fmt.Errorf("Failed to hard delete product (ID: %d): %v", id, err)
	}

	log.Infof("Product hard deleted permanently - ID: %d, Name: %s",
		deletedId,
		deletedName,
	)
	return nil
}

func (r *productRepo) Restore(ctx context.Context, id uint64) error {
	query := `
		UPDATE products 
		SET deleted_at = NULL
		WHERE id = $1 AND deleted_at IS NOT NULL
		RETURNING id, name
	`

	var restoredId uint64
	var restoredName string

	err := r.db.QueryRow(
		ctx,
		query,
		id,
	).Scan(&restoredId, &restoredName)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			log.Warnf("Product not found or not deleted - ID: %d", id)
			return errProductNotFound
		}
		return fmt.Errorf("Failed to restore product (ID: %d): %v", id, err)
	}

	log.Infof("Product restored successfully - ID: %d, Name: %s",
		restoredId,
		restoredName,
	)
	return nil
}

func (r *productRepo) FindByID(ctx context.Context, id uint64) (*dto.ProductDto, error) {
	query := `
		SELECT 
			p.id, 
			p.name, 
			p.description, 
			p.image_url, 
			p.mark, 
			p.price, 
			p.discount, 
			p.sales_count, 
			p.count, 
			p.images, 
			p.features, 
			p.tags,
			(p.price * (100 - p.discount) / 100)::BIGINT AS final_price,
			COALESCE(p.model_code, ''),
			COALESCE(p.variant, ''),
			COALESCE(p.shipped_images, ARRAY[]::text[])
		FROM products p
		WHERE id = $1 AND p.deleted_at IS NULL 
	`

	var product dto.ProductDto

	err := r.db.QueryRow(ctx, query, id).Scan(
		&product.ID,
		&product.Name,
		&product.Description,
		&product.ImageUrl,
		&product.Mark,
		&product.Price,
		&product.Discount,
		&product.SalesCount,
		&product.Count,
		&product.Images,
		&product.Features,
		&product.Tags,
		&product.FinalPrice,
		&product.ModelCode,
		&product.Variant,
		&product.ShippedImages,
	)

	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errProductNotFound
		}
		return nil, fmt.Errorf("Failed to find product by ID %d: %v", id, err)
	}

	return &product, nil
}

// FindByIDAdmin also returns soft deleted products.
func (r *productRepo) FindByIDAdmin(ctx context.Context, id uint64) (*dto.AdminProductDetail, error) {
	var p dto.AdminProductDetail
	err := r.db.QueryRow(ctx, `
		SELECT id, name, description, image_url, mark, price, discount,
			sales_count, count, images, features, tags,
			(price * (100 - discount) / 100)::BIGINT,
			COALESCE(model_code, ''), COALESCE(variant, ''),
			COALESCE(shipped_images, ARRAY[]::text[]),
			(SELECT COUNT(*) FROM stock_alerts a WHERE a.product_id = products.id AND a.notified_at IS NULL),
			deleted_at IS NOT NULL
		FROM products
		WHERE id = $1
	`, id).Scan(
		&p.ID, &p.Name, &p.Description, &p.ImageUrl, &p.Mark, &p.Price, &p.Discount,
				&p.SalesCount, &p.Count, &p.Images, &p.Features, &p.Tags, &p.FinalPrice,
						&p.ModelCode, &p.Variant, &p.ShippedImages, &p.WaitingCount, &p.IsDeleted,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errProductNotFound
		}
		return nil, fmt.Errorf("Failed to find product by ID %d: %v", id, err)
	}
	return &p, nil
}

func (r *productRepo) GetProductImages(ctx context.Context, id uint64) (string, []string, error) {
	query := `SELECT image_url, images FROM products WHERE id = $1`

	var mainImage string
	var galleryImages []string

	err := r.db.QueryRow(ctx, query, id).Scan(&mainImage, &galleryImages)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return "", nil, errProductNotFound
		}
		log.Errorf("Failed to find product images %d: %v", id, err)
		return "", nil, err
	}

	return mainImage, galleryImages, nil
}

func (r *productRepo) UpdateGallery(ctx context.Context, id uint64, images []string) error {
	query := `
		UPDATE products 
		SET images = $1, updated_at = $2
		WHERE id = $3 AND deleted_at IS NULL
		RETURNING id
	`

	var updatedId uint64
	err := r.db.QueryRow(ctx, query, images, time.Now(), id).Scan(&updatedId)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return errProductNotFound
		}
		return fmt.Errorf("Failed to update gallery for product %d: %v", id, err)
	}

	log.Infof("Gallery updated successfully for product ID: %d", id)
	return nil
}

// BulkUpdatePrices changes prices by percent or fixed amount, optionally only inside a price range.
// Results are clamped to [1, maxProductPrice]. Cart price snapshots are synced in the same transaction.
func (r *productRepo) BulkUpdatePrices(ctx context.Context, req dto.PriceChangeReq) (int64, error) {
	var updated int64

	err := pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `
			UPDATE products SET
				price = LEAST($5::bigint, GREATEST(1, ROUND(
					CASE WHEN $1::text = 'percent' THEN price * (1 + $2::float8 / 100)
					ELSE price + $2::float8 END
				)::BIGINT)),
				updated_at = NOW()
			WHERE ($3::bigint = 0 OR price >= $3) AND ($4::bigint = 0 OR price <= $4)
		`, req.Mode, req.Value, int64(req.MinPrice), int64(req.MaxPrice), maxProductPrice)
		if err != nil {
			return fmt.Errorf("failed to update product prices: %w", err)
		}
		updated = tag.RowsAffected()

		_, err = tx.Exec(ctx, `
			UPDATE carts c SET price = p.price
			FROM products p
			WHERE p.id = c.product_id AND c.price <> p.price
		`)
		if err != nil {
			return fmt.Errorf("failed to sync cart prices: %w", err)
		}
		return nil
	})
	if err != nil {
		return 0, err
	}

	log.Infof("Bulk price update done - mode: %s, value: %v, range: %d-%d, updated: %d",
		req.Mode, req.Value, req.MinPrice, req.MaxPrice, updated)
	return updated, nil
}
// FindVariants returns the active products of a model, ordered women, men, set.
func (r *productRepo) FindVariants(ctx context.Context, modelCode string) ([]dto.VariantDto, error) {
	rows, err := r.db.Query(ctx, `
		SELECT id, variant, count
		FROM products
		WHERE model_code = $1 AND deleted_at IS NULL
		ORDER BY array_position(ARRAY['women', 'men', 'set'], variant::text)
	`, modelCode)
	if err != nil {
		return nil, fmt.Errorf("failed to query variants of model %s: %w", modelCode, err)
	}

	variants, err := pgx.CollectRows(rows, pgx.RowToStructByPos[dto.VariantDto])
	if err != nil {
		return nil, fmt.Errorf("failed to scan variants of model %s: %w", modelCode, err)
	}
	return variants, nil
}

func (r *productRepo) UpdateShippedImages(ctx context.Context, id uint64, images []string) error {
	tag, err := r.db.Exec(ctx,
		`UPDATE products SET shipped_images = $1, updated_at = $2 WHERE id = $3 AND deleted_at IS NULL`,
		images, time.Now(), id)
	if err != nil {
		return fmt.Errorf("Failed to update shipped images for product %d: %v", id, err)
	}
	if tag.RowsAffected() == 0 {
		return errProductNotFound
	}
	return nil
}

// QuickUpdate changes only price and/or stock of an active product.
// The row is locked like every other stock flow, and cart price snapshots are synced.
func (r *productRepo) QuickUpdate(ctx context.Context, id uint64, req dto.QuickEditReq) error {
	return pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		if err := lockProduct(ctx, tx, id); err != nil {
			return err
		}

		var price int64
		err := tx.QueryRow(ctx, `
			UPDATE products SET
				price = COALESCE($2::bigint, price),
				count = COALESCE($3::int, count),
				updated_at = NOW()
			WHERE id = $1 AND deleted_at IS NULL
			RETURNING price
		`, id, req.Price, req.Count).Scan(&price)
		if errors.Is(err, pgx.ErrNoRows) {
			return errProductNotFound
		}
		if err != nil {
			return fmt.Errorf("failed to quick update product %d: %w", id, err)
		}

		if req.Price != nil {
			_, err = tx.Exec(ctx,
				`UPDATE carts SET price = $2 WHERE product_id = $1 AND price <> $2`, id, price)
			if err != nil {
				return fmt.Errorf("failed to sync cart prices of product %d: %w", id, err)
			}
		}
		return nil
	})
}