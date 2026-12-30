import { AuthResponse, LoginDto, LoginResponse, OtpRes } from "../types/data-type";

async function post<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`/api${path}`, {
        method: "POST",
        credentials: "include",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({}));

    // A code is already active: not an error, just continue with the remaining time
    if (response.ok || (response.status === 429 && data.retry_after)) return data as T;

    const types: Record<number, string> = {
        400: "VALIDATION_ERROR", 401: "INVALID_PASSWORD", 403: "FORBIDDEN",
        409: "CONFLICT_ERROR", 429: "RATE_LIMIT_EXCEEDED", 500: "INTERNAL_SERVER_ERROR",
    };
    throw { type: types[response.status] ?? "UNKNOWN_ERROR" };
}

export const userService = {
    requestOtp: (number: string) => post<OtpRes>("/auth/otp", { number }),
    verifyOtp: (number: string, code: string, remember: boolean) =>
        post<LoginResponse>("/auth/otp/verify", { number, code, remember }),
    adminLogin: (data: LoginDto) => post<LoginResponse>("/auth/admin/login", data),
    forgotPassword: (number: string) => post<OtpRes>("/auth/admin/forgot", { number }),
    resetPassword: (number: string, code: string, password: string) =>
        post<AuthResponse>("/auth/admin/reset", { number, code, password }),
    createAdmin: (data: LoginDto) => post<AuthResponse>("/admin/signup", data),
    logout: () => post<AuthResponse>("/auth/logout"),
};