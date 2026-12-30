package service

import "fiber-app/repo"

// No extra business rules yet: the service exposes the repo contract.
type IReviewService interface{ repo.IReviewRepo }

func NewReviewService(r repo.IReviewRepo) IReviewService { return r }