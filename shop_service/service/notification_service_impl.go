package service

import (
	"context"
	"fiber-app/dto"
	"fiber-app/repo"

	"github.com/gofiber/fiber/v2/log"
)

type notificationService struct {
	repo repo.INotificationRepo
}

func NewNotificationService(repo repo.INotificationRepo) INotificationService {
	return &notificationService{repo: repo}
}

func (s *notificationService) List(ctx context.Context, userId uint64, page uint8) (dto.NotificationList, error) {
	res, err := s.repo.List(ctx, userId, page)
	if err != nil {
		log.Errorf("Failed to list notifications: user_id=%d, error=%v", userId, err)
	}
	return res, err
}

func (s *notificationService) UnreadCount(ctx context.Context, userId uint64) (uint64, error) {
	n, err := s.repo.UnreadCount(ctx, userId)
	if err != nil {
		log.Errorf("Failed to count unread notifications: user_id=%d, error=%v", userId, err)
	}
	return n, err
}

func (s *notificationService) MarkRead(ctx context.Context, userId, id uint64) error {
	err := s.repo.MarkRead(ctx, userId, id)
	if err != nil {
		log.Errorf("Failed to mark notification read: user_id=%d, id=%d, error=%v", userId, id, err)
	}
	return err
}

func (s *notificationService) MarkAllRead(ctx context.Context, userId uint64) error {
	err := s.repo.MarkAllRead(ctx, userId)
	if err != nil {
		log.Errorf("Failed to mark all notifications read: user_id=%d, error=%v", userId, err)
	}
	return err
}

func (s *notificationService) Send(ctx context.Context, req dto.NotificationSendReq) (dto.NotificationSendRes, error) {
	number := ""
	if req.Mode == "user" {
		number = req.Number
	}

	sent, err := s.repo.Send(ctx, req, number)
	if err != nil {
		log.Errorf("Failed to send notification (mode: %s): %v", req.Mode, err)
		return dto.NotificationSendRes{}, err
	}
	if req.Mode == "user" && sent == 0 {
		return dto.NotificationSendRes{}, repo.ErrNotificationUserNotFound
	}
	log.Infof("Notification sent - mode: %s, recipients: %d", req.Mode, sent)
	return dto.NotificationSendRes{Sent: sent}, nil
}

func (s *notificationService) SavePush(ctx context.Context, userId uint64, sub dto.PushSubscriptionReq) error {
	err := s.repo.SavePush(ctx, userId, sub)
	if err != nil {
		log.Errorf("Failed to save push subscription: user_id=%d, error=%v", userId, err)
	}
	return err
}

func (s *notificationService) DeletePush(ctx context.Context, userId uint64, endpoint string) error {
	err := s.repo.DeletePush(ctx, userId, endpoint)
	if err != nil {
		log.Errorf("Failed to delete push subscription: user_id=%d, error=%v", userId, err)
	}
	return err
}