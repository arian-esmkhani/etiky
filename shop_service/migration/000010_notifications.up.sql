CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind VARCHAR(20) NOT NULL,            -- message | stock | order
    title VARCHAR(120) NOT NULL,
    body VARCHAR(500) NOT NULL DEFAULT '',
    link VARCHAR(500) NOT NULL DEFAULT '',
    read_at TIMESTAMP,
    pushed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notifications_user_created ON notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE read_at IS NULL;
CREATE INDEX idx_notifications_unpushed ON notifications(id) WHERE pushed_at IS NULL;

CREATE TABLE push_subscriptions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_push_subscriptions_user ON push_subscriptions(user_id);

-- A row stays after notifying (notified_at set), so admins can still count who waited
CREATE TABLE stock_alerts (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    notified_at TIMESTAMP,
    PRIMARY KEY (user_id, product_id)
);
CREATE INDEX idx_stock_alerts_waiting ON stock_alerts(product_id) WHERE notified_at IS NULL;

-- Product back in stock (any code path that raises count from 0)
CREATE FUNCTION notify_back_in_stock() RETURNS trigger AS $$
BEGIN
    WITH due AS (
        UPDATE stock_alerts SET notified_at = NOW()
        WHERE product_id = NEW.id AND notified_at IS NULL
        RETURNING user_id
    )
    INSERT INTO notifications (user_id, kind, title, body, link)
    SELECT user_id, 'stock', 'کالای مورد نظر شما موجود شد', left(NEW.name, 400), '/product/' || NEW.id
    FROM due;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_back_in_stock
AFTER UPDATE OF count ON products
FOR EACH ROW
WHEN (COALESCE(OLD.count, 0) = 0 AND COALESCE(NEW.count, 0) > 0 AND NEW.deleted_at IS NULL)
EXECUTE FUNCTION notify_back_in_stock();

-- Order paid: notify every admin
CREATE FUNCTION notify_admins_order_paid() RETURNS trigger AS $$
BEGIN
    INSERT INTO notifications (user_id, kind, title, body, link)
    SELECT u.id, 'order', 'سفارش جدید پرداخت شد',
        'سفارش ' || NEW.id || ' - ' || NEW.amount || ' تومان: ' || COALESCE(left((
            SELECT string_agg(i.product_name || ' ×' || i.quantity, '، ' ORDER BY i.id)
            FROM order_items i WHERE i.order_id = NEW.id), 380), ''),
        '/admin/order'
    FROM users u WHERE u.role = 'admin' AND u.deleted_at IS NULL;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_order_paid
AFTER UPDATE OF status ON orders
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'paid')
EXECUTE FUNCTION notify_admins_order_paid();