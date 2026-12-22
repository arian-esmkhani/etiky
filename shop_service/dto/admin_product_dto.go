package dto

// Field order must match the SELECT in productRepo.Search
type AdminProductSummary struct {
	ID         uint64 `json:"id"`
	Name       string `json:"name"`
	ImageUrl   string `json:"image_url"`
	Mark       string `json:"mark"`
	Price      uint32 `json:"price"`
	Discount   uint8  `json:"discount"`
	FinalPrice uint32 `json:"final_price"`
	Count      uint16 `json:"count"`
	IsDeleted  bool   `json:"is_deleted"`
}

type AdminProductDetail struct {
	ProductDto
	WaitingCount uint64 `json:"waiting_count"`
	IsDeleted    bool   `json:"is_deleted"`
}

type AdminProductList struct {
	Products []AdminProductSummary `json:"products"`
	HasNext  bool                  `json:"has_next"`
}