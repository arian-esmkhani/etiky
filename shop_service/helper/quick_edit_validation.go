package helper

import "fiber-app/dto"

const maxProductCount = 65535 // products.count is read as uint16

// ValidateQuickEdit returns the name of the first invalid field, or "" if valid.
func ValidateQuickEdit(r dto.QuickEditReq) string {
	switch {
	case r.Price == nil && r.Count == nil:
		return "price"
	case r.Price != nil && (*r.Price < 1 || *r.Price > maxPrice):
		return "price"
	case r.Count != nil && (*r.Count < 0 || *r.Count > maxProductCount):
		return "count"
	}
	return ""
}