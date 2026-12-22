package dto

import "time"

type UserNotification struct {
	ID        uint64    `json:"id"`
	Type      string    `json:"type"`
	Title     string    `json:"title"`
	Body      string    `json:"body"`
	Link      string    `json:"link"`
	Read      bool      `json:"read"`
	CreatedAt time.Time `json:"created_at"`
}

type NotificationList struct {
	Notifications []UserNotification `json:"notifications"`
	HasNext       bool               `json:"has_next"`
}

// Mode is "all" or "user"; Number is used only for "user".
type NotificationSendReq struct {
	Mode   string `json:"mode"`
	Number string `json:"number"`
	Title  string `json:"title"`
	Body   string `json:"body"`
	Link   string `json:"link"`
}

type NotificationSendRes struct {
	Sent int64 `json:"sent"`
}

// Same shape as the browser's PushSubscription.toJSON()
type PushSubscriptionReq struct {
	Endpoint string `json:"endpoint"`
	Keys     struct {
		P256dh string `json:"p256dh"`
		Auth   string `json:"auth"`
	} `json:"keys"`
}

// Field order must match the SELECT in notificationRepo.ClaimUnpushed
type PendingPush struct {
	ID       uint64
	Title    string
	Body     string
	Link     string
	Endpoint string
	P256dh   string
	Auth     string
}