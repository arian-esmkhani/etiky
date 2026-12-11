package helper

import (
	"fiber-app/dto"
	"strings"
	"unicode/utf8"
)

const (
	maxArticleTitle = 200
	maxMetaTitle    = 70 // matches meta_title VARCHAR(70)
	maxSections     = 50
	maxParagraphs   = 100
)

var (
	ArticleStatuses  = stringSet("draft", "published")
	metaRobotsValues = stringSet("index, follow", "noindex, follow", "index, nofollow", "noindex, nofollow")
	canonicalModes   = stringSet("self", "custom")
	schemaTypes      = stringSet("Article", "BlogPosting", "NewsArticle")
	titleTags        = stringSet("h2", "h3", "h4")
	paragraphTags    = stringSet("p", "blockquote", "span", "strong", "em", "mark", "code", "a")
)

// ValidateArticle returns the name of the first invalid field, or "" if valid.
func ValidateArticle(a dto.ArticleReq) string {
	switch {
	case !runeRange(a.Title, 1, maxArticleTitle):
		return "title"
	case !ValidSlug(strings.TrimSpace(a.Slug)):
		return "slug"
	case !ArticleStatuses[a.Status]:
		return "status"
	case !runeRange(a.MetaTitle, 1, maxMetaTitle):
		return "meta_title"
	case strings.TrimSpace(a.MetaDescription) == "":
		return "meta_description"
	case !metaRobotsValues[a.MetaRobots]:
		return "meta_robots"
	case !canonicalModes[a.CanonicalMode]:
		return "canonical_mode"
	case a.CanonicalMode == "custom" && strings.TrimSpace(a.CanonicalUrl) == "":
		return "canonical_url"
	case !schemaTypes[a.SchemaType]:
		return "schema_type"
	case len(a.Contents) > maxSections:
		return "contents"
	}

	for _, c := range a.Contents {
		n := len(c.Paragraph)
		if strings.TrimSpace(c.Title) == "" || !titleTags[c.TitleTag] || n > maxParagraphs ||
			len(c.ParagraphTag) != n || len(c.NewLine) != n || len(c.ParagraphLink) != n {
			return "contents"
		}
		for j, tag := range c.ParagraphTag {
			if !paragraphTags[tag] || (tag == "a" && !ValidLink(c.ParagraphLink[j])) {
				return "contents"
			}
		}
	}

	return ""
}

func runeRange(s string, lo, hi int) bool {
	n := utf8.RuneCountInString(strings.TrimSpace(s))
	return n >= lo && n <= hi
}

// ValidLink accepts internal paths ("/...", not protocol-relative "//") or http(s) URLs.
func ValidLink(v string) bool {
	if v == "" || len(v) > 500 || strings.ContainsAny(v, " \t\n") {
		return false
	}
	if strings.HasPrefix(v, "/") {
		return !strings.HasPrefix(v, "//")
	}
	return strings.HasPrefix(v, "https://") || strings.HasPrefix(v, "http://")
}