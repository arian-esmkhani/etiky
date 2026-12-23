package dto

type Banner struct {
	Text string `json:"text"` // **متن** = bold, empty = hidden
	Link string `json:"link"`
}

type Slide struct {
	ID    uint64 `json:"id"`
	Image string `json:"image"`
	Link  string `json:"link"`
}

type SiteContent struct {
	Banner Banner  `json:"banner"`
	Slides []Slide `json:"slides"`
}