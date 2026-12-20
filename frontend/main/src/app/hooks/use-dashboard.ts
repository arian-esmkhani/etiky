import { useCallback, useState } from "react";
import { dashboardService } from "../service/dashboard-service";
import { ApiError } from "../types/api-type";
import { toHookError } from "../lib/auth";

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    UNAUTHORIZED: 'ابتدا وارد حساب کاربری شوید',
    FORBIDDEN: 'دسترسی ادمین لازم است',
    RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useDashboard = () => {
    const [loading, setLoading] = useState(false);

    const getDashboard = useCallback(async () => {
        setLoading(true);
        try {
            return await dashboardService.Get();
        } catch (err) {
            const { type } = err as ApiError;
            throw toHookError(type, MESSAGES[type] ?? 'خطا در دریافت اطلاعات داشبورد');
        } finally {
            setLoading(false);
        }
    }, []);

    return { loading, getDashboard };
};