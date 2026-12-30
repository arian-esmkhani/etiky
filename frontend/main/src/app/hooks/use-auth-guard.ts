import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../ui/toast";
import { useAuthStatus } from "../ui/auth-provider";
import { ADMIN_LOGIN_PATH, buildAuthUrl, isUnauthorized, LOGIN_PATH, OutOfStockError } from "../lib/auth";

/**
 * Sends the user to login and remembers the current page.
 * replace: use for pages that require auth (prevents back-button loop).
*/
export const useAuthGuard = () => {
    const router = useRouter();
    const toast = useToast();
    const { setAuthenticated } = useAuthStatus();

    const redirectToLogin = useCallback((replace = false) => {
        const path = window.location.pathname;
        const login = path.startsWith("/admin") ? ADMIN_LOGIN_PATH : LOGIN_PATH;
        const url = buildAuthUrl(login, path + window.location.search);
        if (replace) router.replace(url);
        else router.push(url);
    }, [router]);

    // Shows the hook's Persian message; on 401 also resets auth state and redirects
    const handleError = useCallback((err: unknown, replace = false) => {
    if (err instanceof OutOfStockError) {
        toast.info(err.message, "دیر رسیدید!");
        return;
    }
    toast.error(err instanceof Error ? err.message : "خطای نامشخص");
    if (isUnauthorized(err)) {
        setAuthenticated(false);
        redirectToLogin(replace);
    }
}, [toast, setAuthenticated, redirectToLogin]);

    return { redirectToLogin, handleError };
};