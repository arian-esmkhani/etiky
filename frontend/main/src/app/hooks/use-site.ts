import { useCallback, useState } from "react";
import { siteService } from "../service/site-service";
import { ApiError } from "../types/api-type";
import { toHookError } from "../lib/auth";
import { Banner, SiteContent } from "../lib/site";

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'اطلاعات وارد شده معتبر نیست',
    UNAUTHORIZED: 'ابتدا وارد حساب کاربری شوید',
    FORBIDDEN: 'دسترسی ادمین لازم است',
    NOT_FOUND: 'اسلاید یافت نشد',
};

export const useSite = () => {
    const [loading, setLoading] = useState(false);

    const call = useCallback(async (action: () => Promise<SiteContent>) => {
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

    const getSite = useCallback(() => call(siteService.Get), [call]);
    const saveBanner = useCallback((b: Banner) => call(() => siteService.SaveBanner(b)), [call]);
    const saveSlide = useCallback((data: FormData, id?: number) =>
        call(() => siteService.SaveSlide(data, id)), [call]);
    const deleteSlide = useCallback((id: number) => call(() => siteService.DeleteSlide(id)), [call]);

    return { loading, getSite, saveBanner, saveSlide, deleteSlide };
};