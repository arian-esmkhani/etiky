import { useCallback, useState } from "react";
import { reviewService as api } from "../service/review-service";
import { ApiError } from "../types/api-type";
import { toHookError } from "../lib/auth";

const MESSAGES: Partial<Record<ApiError["type"], string>> = {
    VALIDATION_ERROR: "متن باید حداقل ۳ کاراکتر و در حد مجاز باشد",
    UNAUTHORIZED: "ابتدا وارد حساب کاربری شوید",
    FORBIDDEN: "امکان ثبت نظر برای این کالا را ندارید",
    NOT_FOUND: "مورد یافت نشد",
    RATE_LIMIT_EXCEEDED: "تعداد درخواست‌ها بیش از حد مجاز است",
};

export const useReview = () => {
    const [loading, setLoading] = useState(false);

    const call = useCallback(async <T>(action: () => Promise<T>): Promise<T> => {
        setLoading(true);
        try {
            return await action();
        } catch (err) {
            const { type } = err as ApiError;
            throw toHookError(type, MESSAGES[type] ?? "خطا در ارتباط با سرور");
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        getReviews: useCallback((id: number) => call(() => api.ForProduct(id)), [call]),
        getEligibility: useCallback((id: number) => call(() => api.Eligibility(id)), [call]),
        createReview: useCallback((id: number, t: string) => call(() => api.Create(id, t)), [call]),
        createStore: useCallback((id: number, t: string) => call(() => api.CreateStore(id, t)), [call]),
        saveSummary: useCallback((id: number, t: string) => call(() => api.SaveSummary(id, t)), [call]),
        listReviews: useCallback((p: boolean, n: number) => call(() => api.List(p, n)), [call]),
        approve: useCallback((id: number) => call(() => api.Approve(id)), [call]),
        remove: useCallback((id: number) => call(() => api.Delete(id)), [call]),
    };
};