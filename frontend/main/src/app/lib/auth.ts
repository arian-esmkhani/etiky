import { ApiError } from "../types/api-type";

export const LOGIN_PATH = "/login";
export const SIGNUP_PATH = "/signup";

const AUTH_PAGES = [LOGIN_PATH, SIGNUP_PATH];

// Lets pages detect 401 after hooks convert ApiError into a Persian Error
export class UnauthorizedError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UnauthorizedError";
    }
}

export const toHookError = (type: ApiError['type'] | undefined, message: string): Error =>
    type === 'UNAUTHORIZED' ? new UnauthorizedError(message) : new Error(message);

export const isUnauthorized = (err: unknown): err is UnauthorizedError =>
    err instanceof UnauthorizedError;

export const buildAuthUrl = (path: string, from: string) =>
    `${path}?from=${encodeURIComponent(from)}`;

// Internal paths only (blocks open redirect) and never back to login/signup
export function getSafeRedirect(from: string | null): string {
    if (!from || !from.startsWith("/") || from.startsWith("//") || from.startsWith("/\\")) return "/";
    const isAuthPage = AUTH_PAGES.some((p) =>
        from === p || from.startsWith(`${p}?`) || from.startsWith(`${p}/`));
    return isAuthPage ? "/" : from;
}