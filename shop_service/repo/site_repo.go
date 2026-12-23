package repo

import (
	"errors"
	"fiber-app/dto"
	"os"
	"slices"
	"sync"
	"sync/atomic"

	"github.com/bytedance/sonic"
)

const siteFile = "../storage/site.json"

// ISiteRepo keeps site content in memory and persists it to a JSON file.
type ISiteRepo interface {
	Get() *dto.SiteContent // read only
	Update(change func(*dto.SiteContent) error) error
}

type siteRepo struct {
	mu   sync.Mutex // serializes writers; readers are lock free
	data atomic.Pointer[dto.SiteContent]
}

func NewSiteRepo() (ISiteRepo, error) {
	content := dto.SiteContent{
		Banner: dto.Banner{Text: "✨ این یک فرصت طلاییه | تا **۵۰٪** تخفیف"},
		Slides: []dto.Slide{ // files in Next public folder
			{ID: 1, Image: "/chekbaner.webp", Link: "/suggested"},
			{ID: 2, Image: "/setbanner.webp", Link: "/sets"},
			{ID: 3, Image: "/watchbanner.webp", Link: "/search?q=ساعت"},
			{ID: 4, Image: "/summerybanner.webp", Link: "/discounts"},
		},
	}

	raw, err := os.ReadFile(siteFile)
	switch {
	case err == nil:
		content = dto.SiteContent{}
		if err := sonic.Unmarshal(raw, &content); err != nil {
			return nil, err
		}
	case !errors.Is(err, os.ErrNotExist):
		return nil, err
	}

	r := &siteRepo{}
	r.data.Store(&content)
	return r, nil
}

func (r *siteRepo) Get() *dto.SiteContent { return r.data.Load() }

func (r *siteRepo) Update(change func(*dto.SiteContent) error) error {
	r.mu.Lock()
	defer r.mu.Unlock()

	next := *r.data.Load()
	next.Slides = slices.Clone(next.Slides)
	if err := change(&next); err != nil {
		return err
	}

	raw, err := sonic.Marshal(next)
	if err != nil {
		return err
	}
	// Write then rename, so a crash never leaves a half written file
	if err := os.WriteFile(siteFile+".tmp", raw, 0o644); err != nil {
		return err
	}
	if err := os.Rename(siteFile+".tmp", siteFile); err != nil {
		return err
	}

	r.data.Store(&next)
	return nil
}