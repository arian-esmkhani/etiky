import { useCallback, useState } from "react";
import { stockAlertService } from "../service/stock-alert-service";
import { ApiError } from "../types/api-type";
import { toHookError } from "../lib/auth";

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'شناسه محصول معتبر نیست',
    UNAUTHORIZED: 'برای ثبت یادآوری ابتدا وارد حساب کاربری شوید',
    CONFLICT_ERROR: 'این کالا هم‌اکنون موجود است',
    RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useStockAlert = () => {
    const [loading, setLoading] = useState(false);

    const call = useCallback(async <T>(action: () => Promise<T>): Promise<T> => {
        setLoading(true);
        try {
            return await action();
        } catch (err) {
            const { type } = err as ApiError;
            // CONFLICT here means "already in stock", not the cart's out-of-stock race
            throw toHookError(type === 'CONFLICT_ERROR' ? undefined : type, MESSAGES[type] ?? 'خطا در ارتباط با سرور');
        } finally {
            setLoading(false);
        }
    }, []);

    const getStatus = useCallback((id: number) => call(() => stockAlertService.Status(id)), [call]);
    const subscribe = useCallback((id: number) => call(() => stockAlertService.Subscribe(id)), [call]);
    const unsubscribe = useCallback((id: number) => call(() => stockAlertService.Unsubscribe(id)), [call]);

    return { loading, getStatus, subscribe, unsubscribe };
};