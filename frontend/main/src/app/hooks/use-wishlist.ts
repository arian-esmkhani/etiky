import { useCallback, useState } from "react";
import { wishlistService } from "../service/wishlist-service";
import { ApiError } from "../types/api-type";
import { toHookError } from "../lib/auth";

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'شناسه محصول معتبر نیست',
    UNAUTHORIZED: 'برای استفاده از علاقه‌مندی‌ها ابتدا وارد حساب کاربری شوید',
    NOT_FOUND: 'محصول مورد نظر یافت نشد',
    RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useWishlist = () => {
    const [loading, setLoading] = useState(false);

    const call = useCallback(async <T>(action: () => Promise<T>): Promise<T> => {
        setLoading(true);
        try {
            return await action();
        } catch (err) {
            const { type } = err as ApiError;
            throw toHookError(type, MESSAGES[type] ?? 'خطا در ارتباط با سرور');
        } finally {
            setLoading(false);
        }
    }, []);

    const listWishlist = useCallback((page: number) => call(() => wishlistService.List(page)), [call]);
    const getStatus = useCallback((id: number) => call(() => wishlistService.Status(id)), [call]);
    const addToWishlist = useCallback((id: number) => call(() => wishlistService.Add(id)), [call]);
    const removeFromWishlist = useCallback((id: number) => call(() => wishlistService.Remove(id)), [call]);

    return { loading, listWishlist, getStatus, addToWishlist, removeFromWishlist };
};