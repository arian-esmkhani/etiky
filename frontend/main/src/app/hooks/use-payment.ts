import { useCallback, useState } from "react";
import { paymentService } from "../service/payment-service";
import { ApiError } from "../types/api-type";
import { PaymentRes, VerifyRes } from "../types/data-type";

export const usePayment = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const startPayment = useCallback(async (): Promise<PaymentRes | null> => {
        setLoading(true);
        setError(null);
        try {
            return await paymentService.StartPayment();
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'سبد خرید خالی است';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'برای پرداخت ابتدا وارد حساب کاربری شوید';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'سبد خرید خالی است یا اطلاعات ارسال ثبت نشده';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const verifyPayment = useCallback(async (authority: string, status: string): Promise<VerifyRes | null> => {
        setLoading(true);
        setError(null);
        try {
            return await paymentService.VerifyPayment(authority, status);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'اطلاعات پرداخت معتبر نیست';
                    break;
                case 'UNAUTHORIZED':
                    errorMessage = 'ابتدا وارد حساب کاربری شوید';
                    break;
                case 'FORBIDDEN':
                    errorMessage = 'این سفارش متعلق به شما نیست';
                    break;
                case 'NOT_FOUND':
                    errorMessage = 'سفارش یافت نشد';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً با پشتیبانی تماس بگیرید';
                    break;
                default:
                    errorMessage = 'خطا در تأیید پرداخت';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        startPayment,
        verifyPayment,
    };
};