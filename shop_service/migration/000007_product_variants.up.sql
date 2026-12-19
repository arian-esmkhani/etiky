ALTER TABLE products
    ADD COLUMN model_code VARCHAR(60),
    ADD COLUMN variant VARCHAR(10),
    ADD CONSTRAINT products_variant_check
        CHECK (variant IS NULL OR variant IN ('women', 'men', 'set')),
    ADD CONSTRAINT products_variant_pair_check
        CHECK ((model_code IS NULL) = (variant IS NULL));

-- Each model can have only one product per variant (also serves model_code lookups)
CREATE UNIQUE INDEX idx_products_model_variant
    ON products (model_code, variant) WHERE model_code IS NOT NULL;