package helper

import (
	"fiber-app/dto"
	"regexp"
)

var postalCodeRegex = regexp.MustCompile(`^[0-9]{10}$`)

// ValidateAddress returns the name of the first invalid field, or "" if valid.
func ValidateAddress(a dto.Address) string {
	switch {
	case !runeRange(a.Province, 2, 40):
		return "province"
	case !runeRange(a.City, 2, 60):
		return "city"
	case !runeRange(a.Address, 10, 500):
		return "address"
	case !postalCodeRegex.MatchString(a.PostalCode):
		return "postal_code"
	case !runeRange(a.Plate, 1, 10):
		return "plate"
	case !runeRange(a.Unit, 0, 10):
		return "unit"
	case !runeRange(a.Title, 1, 30):
		return "title"
	case !runeRange(a.ReceiverName, 3, 80):
		return "receiver_name"
	case !PhoneRegex.MatchString(a.Phone):
		return "phone"
	}
	return ""
}