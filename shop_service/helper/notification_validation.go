package helper

import (
	"fiber-app/dto"
	"net/url"
	"strings"
)

var notificationModes = stringSet("all", "user")

// Push endpoints are called by the server, so only real push services are accepted (SSRF guard).
var pushHosts = []string{
	"fcm.googleapis.com", "push.services.mozilla.com", "notify.windows.com", "push.apple.com",
}

func allowedPushHost(host string) bool {
	for _, h := range pushHosts {
		if host == h || strings.HasSuffix(host, "."+h) {
			return true
		}
	}
	return false
}

// ValidateNotification returns the name of the first invalid field, or "" if valid.
func ValidateNotification(r dto.NotificationSendReq) string {
	switch {
	case !notificationModes[r.Mode]:
		return "mode"
	case r.Mode == "user" && !PhoneRegex.MatchString(r.Number):
		return "number"
	case !runeRange(r.Title, 1, 120):
		return "title"
	case !runeRange(r.Body, 0, 500):
		return "body"
	case r.Link != "" && !ValidLink(r.Link):
		return "link"
	}
	return ""
}

// ValidatePushSubscription returns the name of the first invalid field, or "" if valid.
func ValidatePushSubscription(s dto.PushSubscriptionReq) string {
	u, err := url.Parse(s.Endpoint)
	switch {
	case err != nil || u.Scheme != "https" || len(s.Endpoint) > 1000 || !allowedPushHost(u.Hostname()):
		return "endpoint"
	case s.Keys.P256dh == "" || len(s.Keys.P256dh) > 200:
		return "p256dh"
	case s.Keys.Auth == "" || len(s.Keys.Auth) > 100:
		return "auth"
	}
	return ""
}