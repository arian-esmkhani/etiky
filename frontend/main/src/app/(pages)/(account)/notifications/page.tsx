'use client'

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { useNotification } from "@/app/hooks/use-notification";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useNotificationCount } from "@/app/ui/notification-provider";
import { NotificationItem } from "@/app/components/notifications/notification-item";
import { PushPrompt } from "@/app/components/notifications/push-prompt";
import { AppButton } from "@/app/ui/button";
import { Pagination } from "@/app/ui/pagination";
import { isSafeHref } from "@/app/lib/utils";
import { NotificationList, UserNotification } from "@/app/types/data-type";

export default function NotificationsPage() {
    const router = useRouter();
    const { listNotifications, markRead, markAllRead, loading } = useNotification();
    const { handleError } = useAuthGuard();
    const { unread, setCount } = useNotificationCount();
    const [page, setPage] = useState(0);
    const [data, setData] = useState<NotificationList | null>(null);

    useEffect(() => {
        let active = true;
        listNotifications(page)
            .then((res) => { if (active) setData(res); })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [listNotifications, handleError, page]);

    const items = data?.notifications ?? [];

    // id omitted = every item on this page
    const patchRead = (id?: number) =>
        setData((prev) => prev && {
            ...prev,
            notifications: (prev.notifications ?? []).map((n) =>
                id === undefined || n.id === id ? { ...n, read: true } : n),
        });

    const handleOpen = (n: UserNotification) => {
        if (!n.read) {
            patchRead(n.id);
            setCount(Math.max(0, unread - 1));
            markRead(n.id).catch(() => {}); // silent: the next refresh corrects the counter
        }
        if (!isSafeHref(n.link)) return;
        if (n.link.startsWith("/")) router.push(n.link);
        else window.open(n.link, "_blank", "noopener,noreferrer");
    };

    const handleMarkAll = async () => {
        try {
            await markAllRead();
            patchRead();
            setCount(0);
        } catch (err) {
            handleError(err);
        }
    };

    return (
        <div dir="rtl" className="max-w-2xl mx-auto px-3 pt-4 pb-28 md:pb-8 space-y-4">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">اعلان‌ها</h1>
                {unread > 0 && (
                    <AppButton tone="secondary" onClick={handleMarkAll} disabled={loading}>
                        همه را خوانده‌شده کن ({unread.toLocaleString('fa-IR')})
                    </AppButton>
                )}
            </div>

            <PushPrompt />

            {!data ? (
                <div className="min-h-[40vh] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
                </div>
            ) : items.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
                    <Bell className="w-12 h-12" />
                    <p>اعلانی ندارید</p>
                </div>
            ) : (
                <>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
                        {items.map((n) => (
                            <NotificationItem key={n.id} notification={n} onOpen={handleOpen} />
                        ))}
                    </div>
                    <Pagination page={page} hasNext={data.has_next} loading={loading} onChange={setPage} />
                </>
            )}
        </div>
    );
}