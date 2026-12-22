package service

import (
	"context"
	"fiber-app/dto"
)

// INotificationService handles users' notifications, push subscriptions and admin broadcasts.
type INotificationService interface {
	List(ctx context.Context, userId uint64, page uint8) (dto.NotificationList, error)
	UnreadCount(ctx context.Context, userId uint64) (uint64, error)
	MarkRead(ctx context.Context, userId, id uint64) error
	MarkAllRead(ctx context.Context, userId uint64) error
	Send(ctx context.Context, req dto.NotificationSendReq) (dto.NotificationSendRes, error)
	SavePush(ctx context.Context, userId uint64, s dto.PushSubscriptionReq) error
	DeletePush(ctx context.Context, userId uint64, endpoint string) error
}