import { useCallback, useState } from "react";
import { articleService } from "../service/article-service";
import { ApiError } from "../types/api-type";
import { ArticleListState, ArticleReq } from "../types/data-type";

const ERROR_MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'اطلاعات وارد شده معتبر نیست',
    UNAUTHORIZED: 'ابتدا وارد حساب کاربری شوید',
    FORBIDDEN: 'دسترسی ادمین لازم است',
    NOT_FOUND: 'مقاله یافت نشد',
    CONFLICT_ERROR: 'این اسلاگ قبلاً برای مقاله دیگری استفاده شده است',
    RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useArticle = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Shared loading/error flow: throws Error with a Persian message like other hooks
    const call = useCallback(async <T>(action: () => Promise<T>, fallback: string): Promise<T> => {
        setLoading(true);
        setError(null);
        try {
            return await action();
        } catch (err) {
            const message = ERROR_MESSAGES[(err as ApiError).type] ?? fallback;
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    const listArticles = useCallback((page?: number, q?: string, state?: ArticleListState) =>
        call(() => articleService.ListArticles(page, q, state), 'خطا در دریافت مقالات'), [call]);

    const getArticle = useCallback((id: number) =>
        call(() => articleService.GetArticle(id), 'خطا در دریافت مقاله'), [call]);

    const createArticle = useCallback((data: ArticleReq) =>
        call(() => articleService.CreateArticle(data), 'خطا در ایجاد مقاله'), [call]);

    const updateArticle = useCallback((id: number, data: ArticleReq) =>
        call(() => articleService.UpdateArticle(id, data), 'خطا در ویرایش مقاله'), [call]);

    const softDeleteArticle = useCallback((id: number) =>
        call(() => articleService.SoftDeleteArticle(id), 'خطا در حذف مقاله'), [call]);

    const restoreArticle = useCallback((id: number) =>
        call(() => articleService.RestoreArticle(id), 'خطا در بازیابی مقاله'), [call]);

    const hardDeleteArticle = useCallback((id: number) =>
        call(() => articleService.HardDeleteArticle(id), 'خطا در حذف دائمی مقاله'), [call]);

    const uploadImage = useCallback((file: File) =>
        call(() => articleService.UploadImage(file), 'خطا در آپلود تصویر'), [call]);

    return {
        loading,
        error,
        listArticles,
        getArticle,
        createArticle,
        updateArticle,
        softDeleteArticle,
        restoreArticle,
        hardDeleteArticle,
        uploadImage,
    };
};