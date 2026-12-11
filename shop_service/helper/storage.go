package helper

import (
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2/log"
)

const (
	imagesDir       = "../storage/images"
	imagesURLPrefix = "/images/"
)

var ErrInvalidImage = errors.New("invalid image type")

var allowedImageExt = stringSet(".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif")

// SaveImage stores an uploaded image with a unique URL-safe name and returns its public path.
func SaveImage(file *multipart.FileHeader) (string, error) {
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedImageExt[ext] {
		return "", ErrInvalidImage
	}

	name := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
	physicalPath := filepath.Join(imagesDir, name)

	src, err := file.Open()
	if err != nil {
		return "", fmt.Errorf("failed to open uploaded file: %w", err)
	}
	defer src.Close()

	dst, err := os.Create(physicalPath)
	if err != nil {
		return "", fmt.Errorf("failed to create file %s: %w", physicalPath, err)
	}
	defer dst.Close()

	if _, err := io.Copy(dst, src); err != nil {
		os.Remove(physicalPath)
		return "", fmt.Errorf("failed to write file %s: %w", physicalPath, err)
	}

	return imagesURLPrefix + name, nil
}

// DeleteImage removes a stored image. Only /images/ paths are accepted (no traversal).
func DeleteImage(path string) {
	if !strings.HasPrefix(path, imagesURLPrefix) {
		return
	}
	physicalPath := filepath.Join(imagesDir, filepath.Base(path))
	if err := os.Remove(physicalPath); err != nil && !os.IsNotExist(err) {
		log.Warnf("Failed to delete image %s: %v", physicalPath, err)
	}
}

func stringSet(values ...string) map[string]bool {
	set := make(map[string]bool, len(values))
	for _, v := range values {
		set[v] = true
	}
	return set
}