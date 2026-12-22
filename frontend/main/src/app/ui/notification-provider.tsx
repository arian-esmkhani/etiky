"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNotification } from "../hooks/use-notification";
import { usePush } from "../hooks/use-push";
import { useAuthStatus } from "./auth-provider";
import { useToast } from "./toast";

const POLL_MS = 60_000;

interface NotificationContextType {
    unread: number;
    setCount: (count: number) => void;
    refresh: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

/**
 * Shared unread counter for the bell and the notifications page.
 * Refreshes every minute while the tab is visible, when the tab becomes visible,
 * and instantly when the service worker reports a push.
 */
export function NotificationProvider({ children }: { children: ReactNode }) {
    const toast = useToast();
    const { isAuthenticated } = useAuthStatus();
    const { getUnreadCount } = useNotification();
    const { sync } = usePush();
    const [unread, setUnread] = useState(0);
    const previous = useRef<number | null>(null);

    const setCount = useCallback((count: number) => {
        previous.current = count;
        setUnread(count);
    }, []);

    const refresh = useCallback(async () => {
        try {
            const { count } = await getUnreadCount();
            if (previous.current !== null && count > previous.current) {
                toast.info("اعلان جدید دارید", "اعلان");
            }
            setCount(count);
        } catch {
            // polling is silent
        }
    }, [getUnreadCount, toast, setCount]);

    useEffect(() => {
        if (!isAuthenticated) {
            previous.current = null;
            return;
        }

        refresh();
        sync();

        const tick = () => {
            if (document.visibilityState === "visible") refresh();
        };
        const onMessage = (e: MessageEvent) => {
            if (e.data?.type === "push") refresh();
        };

        const timer = setInterval(tick, POLL_MS);
        document.addEventListener("visibilitychange", tick);
        navigator.serviceWorker?.addEventListener("message", onMessage);
        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", tick);
            navigator.serviceWorker?.removeEventListener("message", onMessage);
        };
    }, [isAuthenticated, refresh, sync]);

    const value = useMemo<NotificationContextType>(
        () => ({ unread: isAuthenticated ? unread : 0, setCount, refresh }),
        [isAuthenticated, unread, setCount, refresh]
    );

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotificationCount() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error("useNotificationCount must be used within a NotificationProvider");
    }
    return context;
}