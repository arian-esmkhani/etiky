package dto

import "time"

type Review struct {
	ID        uint64    `json:"id"`
	Author    string    `json:"author"`
	IsStore   bool      `json:"is_store"`
	Body      string    `json:"body"`
	CreatedAt time.Time `json:"created_at"`
}

type ProductReviews struct {
	Summary string   `json:"summary"`
	Reviews []Review `json:"reviews"`
}

type AdminReview struct {
	ID          uint64    `json:"id"`
	ProductID   uint64    `json:"product_id"`
	ProductName string    `json:"product_name"`
	Number      string    `json:"number"`
	IsStore     bool      `json:"is_store"`
	Body        string    `json:"body"`
	Approved    bool      `json:"approved"`
	CreatedAt   time.Time `json:"created_at"`
}

type AdminReviewList struct {
	Reviews []AdminReview `json:"reviews"`
	HasNext bool          `json:"has_next"`
}