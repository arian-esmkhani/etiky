package dto

import (
	"mime/multipart"
	"time"
)

// For Fetching products from db witch filter
type ProductFilterDto struct {
	Mark      string `json:"mark,omitempty"`
	Feature   string `json:"feature,omitempty"`
	Tag   	  string `json:"tag,omitempty"`
}

type LoginDto struct {
	Number   string `json:"number"`
	Password string `json:"password"`
}

type CreateProductReq struct {
	Name        string
	Description string
	Mark        string
	Price       uint32
	Discount    uint8
	SalesCount  uint64
	Count       uint16
	Features    []string
	Tags        []string
	ModelCode   string
	Variant     string
	ImageFile   *multipart.FileHeader
	ImageFiles  []*multipart.FileHeader
}

type ArticleContentReq struct {
	Title        string   `json:"title"`
	TitleTag     string   `json:"title_tag"`
	Paragraph    []string `json:"paragraph"`
	ParagraphTag []string `json:"paragraph_tag"`
	NewLine      []bool   `json:"new_line"`
	ParagraphLink []string `json:"paragraph_link"`
	ImgUrl       string   `json:"img_url"`
	Order        uint8    `json:"-"` // Set by service from array position
}

type ArticleReq struct {
	Title            string              `json:"title"`
	Description      string              `json:"description"`
	Status           string              `json:"status"`
	ImgUrl           string              `json:"img_url"`
	VideoUrl         string              `json:"video_url"`
	Tags             []string            `json:"tags"`
	Slug             string              `json:"slug"`
	MetaTitle        string              `json:"meta_title"`
	MetaDescription  string              `json:"meta_description"`
	MetaRobots       string              `json:"meta_robots"`
	CanonicalMode    string              `json:"canonical_mode"`
	CanonicalUrl     string              `json:"canonical_url"`
	BreadcrumbTitle  string              `json:"breadcrumb_title"`
	BreadcrumbParent string              `json:"breadcrumb_parent"`
	BreadcrumbUrl    string              `json:"breadcrumb_url"`
	SchemaType       string              `json:"schema_type"`
	OGTitle          string              `json:"og_title"`
	OGDescription    string              `json:"og_description"`
	OGImage          string              `json:"og_image"`
	PublishedAt      *time.Time          `json:"published_at"`
	Contents         []ArticleContentReq `json:"contents"`
}

type ArticleListFilter struct {
	Query string
	State string // "", "draft", "published", "deleted"
	Page  uint8
}

// Value is signed: positive raises prices, negative lowers them.
// MinPrice/MaxPrice filter on the current price; 0 means "no limit".
type PriceChangeReq struct {
	Mode     string  `json:"mode"` // "percent" or "amount"
	Value    float64 `json:"value"`
	MinPrice uint32  `json:"min_price"`
	MaxPrice uint32  `json:"max_price"`
}

// Both fields are optional; nil means "leave unchanged".
type QuickEditReq struct {
	Price *int64 `json:"price"`
	Count *int64 `json:"count"`
}