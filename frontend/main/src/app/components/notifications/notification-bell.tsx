"use client"

import Link from "next/link";
import { Bell } from "lucide-react";
import { useNotificationCount } from "@/app/ui/notification-provider";

export function NotificationBell() {
    const { unread } = useNotificationCount();

    return (
        <Link
            href="/notifications"
            aria-label={unread > 0 ? `اعلان‌ها، ${unread} خوانده‌نشده` : "اعلان‌ها"}
            className="relative p-1 hover:text-rose-800 transition-colors"
        >
            <Bell size={22} />
            {unread > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[rgb(217,47,74)]
                text-white text-[10px] font-bold leading-none flex items-center justify-center">
                    {unread > 99 ? "۹۹+" : unread.toLocaleString('fa-IR')}
                </span>
            )}
        </Link>
    );
}