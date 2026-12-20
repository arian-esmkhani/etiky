package dto

// Getting data for cafe preview (slider, cart, etc) with pagination
type PreviewProductRes struct {
	Products []PreviewProductDto  `json:"products"`
	HasNext  bool      		 	  `json:"has_next"`
}

type CartRes struct {
	CartDto    []CartDto `json:"cart"`
	FinalPrice uint32    `json:"final_price"`
}

type PaymentRes struct {
	PaymentURL string `json:"payment_url"`
}

type VerifyRes struct {
	Success bool   `json:"success"`
	RefID   int64  `json:"ref_id,omitempty"`
	OrderID uint64 `json:"order_id,omitempty"`
}

type ArticleListRes struct {
	Articles []ArticleSummaryDto `json:"articles"`
	HasNext  bool                `json:"has_next"`
}

type PriceChangeRes struct {
	Updated int64 `json:"updated"`
}