package helper

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"math/big"
	"regexp"
)

var OTPRegex = regexp.MustCompile(`^[0-9]{5}$`)

func GenerateOTP() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(100000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%05d", n.Int64()), nil
}

func HashOTP(secret []byte, number, code string) string {
	m := hmac.New(sha256.New, secret)
	m.Write([]byte(number + ":" + code))
	return hex.EncodeToString(m.Sum(nil))
}