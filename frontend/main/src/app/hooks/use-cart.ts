
import { useCallback, useState } from "react";
import { cartService } from "../service/cart-service";
import { ApiError } from "../types/api-type";
import { CartRes, CartQuantityRes } from "../types/data-type";
import { toHookError } from "../lib/auth";

export const useCart = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const addToCart = useCallback(async (id: number): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await cartService.AddToCart(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'برای افزودن محصول به سبد خرید ابتدا وارد حساب کاربری شوید';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'CONFLICT_ERROR':
                    errorMessage = 'خریدار دیگری زودتر این کالا را برداشت و موجودی آن تمام شده است';
                    break;
                default:
                    errorMessage = 'خطا در افزودن محصول به سبد خرید';
            }
            setError(errorMessage);
            throw toHookError(error.type, errorMessage);;
        } finally {
            setLoading(false);
        }
    }, []);

    const updateCartItem = useCallback(async (id: number, status: boolean): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await cartService.UpdateCartItem(id, status);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'اطلاعات وارد شده معتبر نیست';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'برای ویرایش سبد خرید ابتدا وارد حساب کاربری شوید';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'CONFLICT_ERROR':
                    errorMessage = 'خریدار دیگری زودتر این کالا را برداشت و موجودی آن تمام شده است';
                    break;
                default:
                    errorMessage = 'خطا در ویرایش محصول در سبد خرید';
            }
            setError(errorMessage);
            throw toHookError(error.type, errorMessage);;
        } finally {
            setLoading(false);
        }
    }, []);

    const removeFromCart = useCallback(async (id: number): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await cartService.RemoveFromCart(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'برای حذف محصول ابتدا وارد حساب کاربری شوید';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در حذف محصول از سبد خرید';
            }
            setError(errorMessage);
            throw toHookError(error.type, errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const getCart = useCallback(async (): Promise<CartRes | null> => {
        setLoading(true);
        setError(null);
        try {
            return await cartService.GetCart();
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'UNAUTHORIZED':
                    errorMessage = 'برای مشاهده سبد خرید ابتدا وارد حساب کاربری شوید';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در دریافت سبد خرید';
            }
            setError(errorMessage);
            throw toHookError(error.type, errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const getProductQuantity = useCallback(async (id: number): Promise<CartQuantityRes | null> => {
        setLoading(true);
        setError(null);
        try {
            return await cartService.GetProductQuantity(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'برای مشاهده تعداد محصول ابتدا وارد حساب کاربری شوید';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در دریافت تعداد محصول در سبد خرید';
            }
            setError(errorMessage);
            throw toHookError(error.type, errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        addToCart,
        updateCartItem,
        removeFromCart,
        getCart,
        getProductQuantity,
    };
};
