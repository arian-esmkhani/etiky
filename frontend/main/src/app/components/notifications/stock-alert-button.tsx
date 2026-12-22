"use client"

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { useStockAlert } from "@/app/hooks/use-stock-alert";
import { usePush } from "@/app/hooks/use-push";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { useToast } from "@/app/ui/toast";
import { cn } from "@/app/lib/utils";

// Shown only for out-of-stock products. Optimistic toggle with rollback on failure.
export function StockAlertButton({ productId }: { productId: number }) {
    const toast = useToast();
    const { isAuthenticated } = useAuthStatus();
    const { redirectToLogin, handleError } = useAuthGuard();
    const { getStatus, subscribe, unsubscribe } = useStockAlert();
    const { status, enable } = usePush();
    const [waiting, setWaiting] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) return;
        let active = true;
        getStatus(productId)
            .then((res) => { if (active) setWaiting(res.waiting); })
            .catch(() => {}); // status is optional here
        return () => { active = false; };
    }, [productId, isAuthenticated, getStatus]);

    const toggle = async () => {
        if (isAuthenticated === false) {
            toast.warning("برای دریافت خبر موجود شدن ابتدا وارد حساب کاربری شوید");
            redirectToLogin();
            return;
        }
        if (busy) return;

        const next = !waiting;
        setWaiting(next);
        setBusy(true);
        try {
            // Best moment to ask for browser permission; called inside the click so the prompt is allowed
            if (next && status === "off") void enable();
            await (next ? subscribe(productId) : unsubscribe(productId));
            toast.success(next ? "وقتی موجود شد خبرتان می‌کنیم" : "یادآوری لغو شد");
        } catch (err) {
            setWaiting(!next);
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-1.5">
            <button
                type="button"
                onClick={toggle}
                aria-pressed={waiting}
                className={cn(
                    "w-full flex items-center justify-center gap-2 py-3 rounded-xl border text-sm transition-colors",
                    waiting
                        ? "border-green-600 bg-green-50 text-green-700 font-bold"
                        : "border-[rgb(217,47,74)] text-[rgb(217,47,74)] hover:bg-[rgb(217,47,74)]/10"
                )}
            >
                {waiting ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                {waiting ? "یادآوری فعال است (لغو)" : "وقتی موجود شد خبرم کن"}
            </button>
            {waiting && (
                <p className="text-center text-xs text-gray-500">
                    به‌محض موجود شدن، در بخش اعلان‌ها و مرورگر به شما خبر می‌دهیم.
                </p>
            )}
        </div>
    );
}