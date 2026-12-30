CREATE TABLE reviews (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    body       VARCHAR(500) NOT NULL,
    is_store   BOOLEAN NOT NULL DEFAULT FALSE,
    approved   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_reviews_one_per_buyer ON reviews(user_id, product_id) WHERE NOT is_store;
CREATE INDEX idx_reviews_product ON reviews(product_id, created_at DESC) WHERE approved;
CREATE INDEX idx_reviews_pending ON reviews(created_at DESC) WHERE NOT approved;

CREATE TABLE review_summaries (
    product_id BIGINT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    body       VARCHAR(1000) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);