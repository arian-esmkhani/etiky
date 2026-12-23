package service

import (
	"errors"
	"fiber-app/dto"
	"fiber-app/helper"
	"fiber-app/repo"
	"mime/multipart"
	"slices"
	"time"
)

const maxSlides = 10

var (
	ErrSlideNotFound = errors.New("slide not found")
	ErrTooManySlides = errors.New("too many slides")
)

type ISiteService interface {
	Get() *dto.SiteContent
	UpdateBanner(b dto.Banner) error
	AddSlide(link string, file *multipart.FileHeader) error
	UpdateSlide(id uint64, link string, file *multipart.FileHeader) error // file may be nil
	DeleteSlide(id uint64) error
}

type siteService struct {
	repo repo.ISiteRepo
}

func NewSiteService(repo repo.ISiteRepo) ISiteService {
	return &siteService{repo: repo}
}

func (s *siteService) Get() *dto.SiteContent { return s.repo.Get() }

func (s *siteService) UpdateBanner(b dto.Banner) error {
	return s.repo.Update(func(c *dto.SiteContent) error {
		c.Banner = b
		return nil
	})
}

func (s *siteService) AddSlide(link string, file *multipart.FileHeader) error {
	path, err := helper.SaveImage(file)
	if err != nil {
		return err
	}
	err = s.repo.Update(func(c *dto.SiteContent) error {
		if len(c.Slides) >= maxSlides {
			return ErrTooManySlides
		}
		c.Slides = append(c.Slides, dto.Slide{ID: uint64(time.Now().UnixMilli()), Image: path, Link: link})
		return nil
	})
	if err != nil {
		helper.DeleteImage(path)
	}
	return err
}

func (s *siteService) UpdateSlide(id uint64, link string, file *multipart.FileHeader) error {
	var newPath, oldPath string
	if file != nil {
		path, err := helper.SaveImage(file)
		if err != nil {
			return err
		}
		newPath = path
	}

	err := s.repo.Update(func(c *dto.SiteContent) error {
		i := slideIndex(c.Slides, id)
		if i < 0 {
			return ErrSlideNotFound
		}
		c.Slides[i].Link = link
		if newPath != "" {
			oldPath, c.Slides[i].Image = c.Slides[i].Image, newPath
		}
		return nil
	})
	if err != nil {
		helper.DeleteImage(newPath)
		return err
	}
	helper.DeleteImage(oldPath) // only /images/ paths are removed
	return nil
}

func (s *siteService) DeleteSlide(id uint64) error {
	var oldPath string
	err := s.repo.Update(func(c *dto.SiteContent) error {
		i := slideIndex(c.Slides, id)
		if i < 0 {
			return ErrSlideNotFound
		}
		oldPath = c.Slides[i].Image
		c.Slides = slices.Delete(c.Slides, i, i+1)
		return nil
	})
	if err == nil {
		helper.DeleteImage(oldPath)
	}
	return err
}

func slideIndex(slides []dto.Slide, id uint64) int {
	return slices.IndexFunc(slides, func(s dto.Slide) bool { return s.ID == id })
}