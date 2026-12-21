package helper

import (
	"fiber-app/dto"
	"time"
)

var orderStatuses = stringSet("pending", "paid", "preparing", "shipped", "delivered", "failed")

func validDate(v string) bool {
	if v == "" {
		return true
	}
	_, err := time.Parse("2006-01-02", v)
	return err == nil
}

// ValidateOrderFilter returns the name of the first invalid field, or "" if valid.
func ValidateOrderFilter(f dto.OrderListFilter) string {
	switch {
	case f.Status != "" && !orderStatuses[f.Status]:
		return "status"
	case !runeRange(f.Query, 0, 100):
		return "q"
	case !validDate(f.From):
		return "from"
	case !validDate(f.To):
		return "to"
	case f.From != "" && f.To != "" && f.From > f.To:
		return "to"
	}
	return ""
}