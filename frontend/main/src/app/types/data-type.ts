// Getting data for cafe preview (slider, cart, etc)
export interface PreviewProductDto{
    id:         number;
    name:       string;
	img_url:    string;
	price:      number;
	discount:   number;
	final_price: number;
}

// Getting data for cafe preview (slider, cart, etc) with pagination
export interface PreviewProductRes {
	products: PreviewProductDto[];
	has_next: boolean;
}


// For Fetching products from db witch filter
export interface ProductFilterDto {
	mark:    string;
	feature: string;
	tag:     string;
}

// Inner content structure of the article
export interface ContentDto {
    content_title: string;
    title_tag: string;
    paragraph: string[];
    paragraph_tag: string[];
    new_line: boolean[];
    paragraph_link?: string[];
    content_img_url?: string; // Optional due to omitempty tag in Go
    order: number;
}

// Full article structure
export interface ArticleDto {
    id: number;
    title: string;
    description: string;
    views_count: number;
    author_id?: number; // Optional due to pointer and omitempty in Go
    status: string;
    img_url?: string;
    video_url?: string;
    tags?: string[];
    
    // SEO
    slug: string;
    meta_title: string;
    meta_description: string;
    meta_robots: string;
    canonical_mode: string;
    canonical_url: string;
    breadcrumb_title: string;
    breadcrumb_parent: string;
    breadcrumb_url: string;
    schema_type: string;

    // Date (as string since they come from JSON)
    published_at?: string; 
    updated_at?: string;

    // Admin only
    og_title?: string;
    og_description?: string;
    og_image?: string;
    deleted_at?: string;

    // Content
    content: ContentDto[];
}

// admin article

export type ArticleStatus = 'draft' | 'published';
export type ArticleListState = '' | ArticleStatus | 'deleted';

export interface ArticleContentReq {
    title: string;
    title_tag: string;
    paragraph: string[];
    paragraph_tag: string[];
    new_line: boolean[];
    paragraph_link?: string[];
    img_url: string;
}

export interface ArticleReq {
    title: string;
    description: string;
    status: ArticleStatus;
    img_url: string;
    video_url: string;
    tags: string[];
    slug: string;
    meta_title: string;
    meta_description: string;
    meta_robots: string;
    canonical_mode: string;
    canonical_url: string;
    breadcrumb_title: string;
    breadcrumb_parent: string;
    breadcrumb_url: string;
    schema_type: string;
    og_title: string;
    og_description: string;
    og_image: string;
    published_at?: string;
    contents: ArticleContentReq[];
}

export interface ArticleSummaryDto {
    id: number;
    title: string;
    slug: string;
    status: string;
    views_count: number;
    published_at: string;
    deleted_at?: string;
}

export interface ArticleListRes {
    articles: ArticleSummaryDto[];
    has_next: boolean;
}

export interface LoginDto {
    number: string;
    password: string;
}

export interface AuthResponse {
    message: string;
}

export interface LoginResponse {
    success: boolean;
}

export interface OtpRes {
    retry_after: number;
}

export type ProductVariant = 'women' | 'men' | 'set';

export interface VariantDto {
    id: number;
    variant: ProductVariant;
    count: number;
}

export interface ProductDto {
    id: number;
    name: string;
    description: string;
    image_url: string;
    mark: string;
    price: number;
    final_price: number;
    discount: number;
    sales_count: number;
    count: number;
    images: string[];
    features: string[];
    tags: string[];
    model_code: string;
    variant: string;
    variants?: VariantDto[];
    shipped_images?: string[];
}

// cart
export interface CartDto {
    id: number;
    product_id: number;
    quantity: number;
    price: number;
    discount: number;
    final_price: number;
    name: string;
    img_url: string;
    count: number;
}

export interface CartRes {
    cart: CartDto[];
    final_price: number;
}

export interface CartQuantityRes {
    quantity: number;
    inCart: boolean;
}

// payment

export interface PaymentRes {
    payment_url: string;
}

export interface VerifyRes {
    success: boolean;
    ref_id?: number;
    order_id?: number;
}

// orders
export interface Address {
    province: string;
    city: string;
    address: string;
    postal_code: string;
    plate: string;
    unit: string;
    title: string;
    receiver_name: string;
    phone: string;
}

export type OrderStatus = 'pending' | 'paid' | 'preparing' | 'shipped' | 'delivered' | 'failed';

export interface AdminOrderSummary {
    id: number;
    amount: number;
    status: OrderStatus;
    receiver_name: string;
    phone: string;
    city: string;
    created_at: string;
}

export interface AdminOrderItem {
    product_id: number;
    name: string;
    quantity: number;
    original_price: number;
    discount: number;
    unit_price: number;
    stock_at_sale: number | null;
    sales_at_sale: number | null;
}

export interface AdminOrderDetail {
    id: number;
    user_id: number;
    amount: number;
    status: OrderStatus;
    ref_id: number | null;
    tracking_code: string;
    created_at: string;
    paid_at: string | null;
    shipping: Address;
    items: AdminOrderItem[];
}

export interface AdminOrderList {
    orders: AdminOrderSummary[] | null;
    has_next: boolean;
    counts: Record<string, number> | null;
}

export interface OrderListQuery {
    page: number;
    status: OrderStatus | "";
    q: string;
    from: string; // YYYY-MM-DD, "" = no limit
    to: string;
}

export interface BulkStatusRes {
    updated: number;
    skipped: number;
}

// admin products
export type AdminProductState = '' | 'active' | 'deleted' | 'low';

export interface AdminProductSummary {
    id: number;
    name: string;
    image_url: string;
    mark: string;
    price: number;
    discount: number;
    final_price: number;
    count: number;
    is_deleted: boolean;
}

export interface AdminProductDetail extends ProductDto {
    is_deleted: boolean;
    waiting_count: number;
}
export interface AdminProductList {
    products: AdminProductSummary[];
    has_next: boolean;
}

export interface UserOrderItem {
    name: string;
    quantity: number;
}

export interface UserOrder {
    id: number;
    amount: number;
    status: OrderStatus;
    tracking_code: string;
    created_at: string;
    items: UserOrderItem[] | null;
}

export interface UserOrderList {
    orders: UserOrder[] | null;
    has_next: boolean;
}

// bulk price change
export type PriceChangeMode = 'percent' | 'amount';

export interface PriceChangeReq {
    mode: PriceChangeMode;
    value: number; // signed: negative lowers prices
    min_price: number; // 0 = no limit
    max_price: number; // 0 = no limit
}

export interface PriceChangeRes {
    updated: number;
}

// wishlist
export interface WishlistStatusRes {
    inWishlist: boolean;
}

// admin dashboard
export interface DashboardStockProduct {
    id: number;
    name: string;
    count: number;
}

export interface DashboardTopProduct {
    id: number;
    name: string;
    sales_count: number;
}

export interface DashboardRes {
    awaiting_orders: number;
    preparing_orders: number;
    today_amount: number;
    today_orders: number;
    week_amount: number;
    week_orders: number;
    low_stock: DashboardStockProduct[] | null;
    top_products: DashboardTopProduct[] | null;
}

export interface QuickEditReq {
    price?: number;
    count?: number;
}

// notifications
export type NotificationType = 'message' | 'stock' | 'order';
export type NotificationAudience = 'all' | 'user';

export interface UserNotification {
    id: number;
    type: NotificationType;
    title: string;
    body: string;
    link: string;
    read: boolean;
    created_at: string;
}

export interface NotificationList {
    notifications: UserNotification[] | null;
    has_next: boolean;
}

export interface NotificationSendReq {
    mode: NotificationAudience;
    number: string;
    title: string;
    body: string;
    link: string;
}

export interface NotificationSendRes {
    sent: number;
}

export interface PushKeyRes {
    public_key: string;
    enabled: boolean;
}

export interface StockAlertStatusRes {
    waiting: boolean;
}

// Article preview for home page sliders
export interface ArticlePreviewDto {
    id: number;
    title: string;
    slug: string;
    img_url: string;
    published_at: string;
}

export interface Review {
    id: number;
    author: string;
    is_store: boolean;
    body: string;
    created_at: string;
}

export interface ProductReviews {
    summary: string;
    reviews: Review[] | null;
}

export interface AdminReview {
    id: number;
    product_id: number;
    product_name: string;
    number: string;
    is_store: boolean;
    body: string;
    approved: boolean;
    created_at: string;
}

export interface AdminReviewList {
    reviews: AdminReview[] | null;
    has_next: boolean;
}