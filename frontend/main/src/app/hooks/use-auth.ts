import { useCallback, useState } from "react";
import { userService } from "../service/user-service";
import { ApiError } from "../types/api-type";
import { LoginDto } from "../types/data-type";

const MESSAGES: Partial<Record<ApiError["type"], string>> = {
    VALIDATION_ERROR: "اطلاعات وارد شده معتبر نیست",
    INVALID_PASSWORD: "کد یا رمز عبور اشتباه یا منقضی شده است",
    CONFLICT_ERROR: "این شماره قبلاً ادمین است",
    FORBIDDEN: "دسترسی ادمین لازم است",
    RATE_LIMIT_EXCEEDED: "تعداد درخواست‌ها بیش از حد مجاز است، کمی بعد تلاش کنید",
    INTERNAL_SERVER_ERROR: "خطای سرور، لطفاً دقایقی دیگر تلاش کنید",
};

export const useAuth = () => {
    const [loading, setLoading] = useState(false);

    const call = useCallback(async <T>(action: () => Promise<T>): Promise<T> => {
        setLoading(true);
        try {
            return await action();
        } catch (err) {
            throw new Error(MESSAGES[(err as ApiError).type] ?? "خطا در ارتباط با سرور");
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        requestOtp: useCallback((n: string) => call(() => userService.requestOtp(n)), [call]),
        verifyOtp: useCallback((n: string, c: string, r: boolean) =>
            call(() => userService.verifyOtp(n, c, r)), [call]),
        adminLogin: useCallback((d: LoginDto) => call(() => userService.adminLogin(d)), [call]),
        forgotPassword: useCallback((n: string) => call(() => userService.forgotPassword(n)), [call]),
        resetPassword: useCallback((n: string, c: string, p: string) =>
            call(() => userService.resetPassword(n, c, p)), [call]),
        createAdmin: useCallback((d: LoginDto) => call(() => userService.createAdmin(d)), [call]),
        logout: useCallback(() => call(userService.logout), [call]),
    };
};