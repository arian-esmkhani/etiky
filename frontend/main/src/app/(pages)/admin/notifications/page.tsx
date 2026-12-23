'use client'

import { useNotification } from "@/app/hooks/use-notification";
import { NotificationForm } from "@/app/components/admin/notification-form";
import { useToast } from "@/app/ui/toast";
import { NotificationSendReq } from "@/app/types/data-type";

export default function AdminNotificationsPage() {
    const { sendNotification, loading } = useNotification();
    const toast = useToast();

    const handleSubmit = async (req: NotificationSendReq): Promise<boolean> => {
        try {
            const res = await sendNotification(req);
            toast.success(`اعلان برای ${res.sent.toLocaleString('fa-IR')} نفر ارسال شد`);
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "خطای نامشخص");
            return false;
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-3 lg:mt-2 space-y-6 pb-28 md:pb-8" dir="rtl">
            <div>
                <h1 className="text-3xl font-bold text-[rgb(217,47,74)] mb-2 text-right">ارسال اعلان</h1>
                <p className="text-gray-600 text-right">
                    ارسال پیام به یک کاربر یا همه کاربران
                </p>
            </div>
            <NotificationForm loading={loading} onSubmit={handleSubmit} />
        </div>
    );
}