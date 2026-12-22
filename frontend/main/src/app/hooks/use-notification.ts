import { useCallback, useState } from "react";
import { notificationService } from "../service/notification-service";
import { ApiError } from "../types/api-type";
import { NotificationSendReq } from "../types/data-type";
import { toHookError } from "../lib/auth";

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'اطلاعات وارد شده معتبر نیست',
    UNAUTHORIZED: 'ابتدا وارد حساب کاربری شوید',
    FORBIDDEN: 'دسترسی ادمین لازم است',
    NOT_FOUND: 'کاربری با این شماره یافت نشد',
    RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useNotification = () => {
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

    const listNotifications = useCallback((page: number) =>
        call(() => notificationService.List(page)), [call]);
    const getUnreadCount = useCallback(() => call(notificationService.UnreadCount), [call]);
    const markRead = useCallback((id: number) => call(() => notificationService.MarkRead(id)), [call]);
    const markAllRead = useCallback(() => call(notificationService.MarkAllRead), [call]);
    const sendNotification = useCallback((data: NotificationSendReq) =>
        call(() => notificationService.Send(data)), [call]);

    return { loading, listNotifications, getUnreadCount, markRead, markAllRead, sendNotification };
};