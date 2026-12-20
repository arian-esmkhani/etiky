package helper

import (
	"fiber-app/dto"
	"math"
)

const (
	minPricePercent = -90
	maxPricePercent = 500
)

var priceChangeModes = stringSet("percent", "amount")

// ValidatePriceChange returns the name of the first invalid field, or "" if valid.
func ValidatePriceChange(r dto.PriceChangeReq) string {
	switch {
	case !priceChangeModes[r.Mode]:
		return "mode"
	case r.Value == 0:
		return "value"
	case r.Mode == "percent" && (r.Value < minPricePercent || r.Value > maxPricePercent):
		return "value"
	case r.Mode == "amount" && (math.Abs(r.Value) > maxPrice || r.Value != math.Trunc(r.Value)):
		return "value"
	case r.MinPrice > maxPrice || r.MaxPrice > maxPrice:
		return "price_range"
	case r.MinPrice > 0 && r.MaxPrice > 0 && r.MinPrice > r.MaxPrice:
		return "price_range"
	}
	return ""
}