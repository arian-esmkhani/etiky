"use client"

import { useState } from "react";
import { Bell, ChevronLeft, MessageSquare, PackageCheck, ShoppingBag, type LucideIcon } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { timeAgo } from "@/app/lib/notification";
import { NotificationType, UserNotification } from "@/app/types/data-type";

const ICONS: Record<NotificationType, LucideIcon> = {
    message: MessageSquare,
    stock: PackageCheck,
    order: ShoppingBag,
};

interface NotificationItemProps {
    notification: UserNotification;
    onOpen?: (notification: UserNotification) => void; // omitted = static preview
}

// Unread: tinted row, bold title, red dot. Read: muted. Without a link the click expands the text.
export function NotificationItem({ notification: n, onOpen }: NotificationItemProps) {
    const [expanded, setExpanded] = useState(false);
    const Icon = ICONS[n.type] ?? Bell;

    const handleClick = () => {
        if (!n.link) setExpanded((v) => !v);
        onOpen?.(n);
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={!onOpen}
            className={cn(
                "w-full flex items-start gap-3 p-3 sm:p-4 text-right transition-colors disabled:cursor-default",
                n.read ? "bg-white hover:bg-gray-50" : "bg-rose-50/60 hover:bg-rose-50"
            )}
        >
            <span className={cn(
                "shrink-0 w-9 h-9 rounded-full flex items-center justify-center",
                n.read ? "bg-gray-100 text-gray-400" : "bg-[rgb(217,47,74)]/10 text-[rgb(217,47,74)]"
            )}>
                <Icon className="w-4 h-4" />
            </span>

            <span className="flex-1 min-w-0 space-y-0.5">
                <span className={cn(
                    "block text-sm",
                    n.read ? "font-medium text-gray-500" : "font-bold text-gray-900"
                )}>
                    {n.title}
                </span>
                {n.body && (
                    <span className={cn(
                        "block text-xs sm:text-sm leading-6 whitespace-pre-line",
                        n.read ? "text-gray-400" : "text-gray-600",
                        !expanded && "line-clamp-2"
                    )}>
                        {n.body}
                    </span>
                )}
                <span className="block text-[11px] text-gray-400">{timeAgo(n.created_at)}</span>
            </span>

            {!n.read ? (
                <span className="shrink-0 mt-2 w-2 h-2 rounded-full bg-[rgb(217,47,74)]" aria-label="خوانده‌نشده" />
            ) : n.link ? (
                <ChevronLeft className="shrink-0 mt-2 w-4 h-4 text-gray-300" />
            ) : null}
        </button>
    );
}