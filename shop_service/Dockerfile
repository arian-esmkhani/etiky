# syntax=docker/dockerfile:1.7
ARG GO_VERSION=1.24

FROM golang:${GO_VERSION}-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/shop_service .

FROM alpine:3.21
# ca-certificates: HTTPS calls to Zarinpal. tzdata: TZ env support.
RUN apk add --no-cache ca-certificates tzdata \
    && addgroup -g 10001 -S app && adduser -u 10001 -S -G app app \
    && mkdir -p /app/shop_service /app/storage/images \
    && chown -R app:app /app

# The code uses "../storage/images", so the binary must run from /app/shop_service
WORKDIR /app/shop_service
COPY --from=build /out/shop_service ./shop_service

USER app
ENV APP_PORT=:5002
EXPOSE 5002

HEALTHCHECK --interval=15s --timeout=3s --start-period=25s --retries=3 \
    CMD wget -qO /dev/null http://127.0.0.1:5002/metrics || exit 1

ENTRYPOINT ["./shop_service"]