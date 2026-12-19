package helper

import "regexp"

var (
	modelCodeRegex  = regexp.MustCompile(`^[a-z0-9-]{1,60}$`)
	productVariants = stringSet("women", "men", "set")
)

// ValidateVariant returns the name of the first invalid field, or "" if valid.
// Both empty means the product has no variants.
func ValidateVariant(modelCode, variant string) string {
	if modelCode == "" && variant == "" {
		return ""
	}
	if !modelCodeRegex.MatchString(modelCode) {
		return "model_code"
	}
	if !productVariants[variant] {
		return "variant"
	}
	return ""
}