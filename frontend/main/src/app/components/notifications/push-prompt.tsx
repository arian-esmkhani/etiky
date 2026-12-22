"use client"

import { BellRing } from "lucide-react";
import { AppButton } from "@/app/ui/button";
import { useToast } from "@/app/ui/toast";
import { usePush } from "@/app/hooks/use-push";

export function PushPrompt() {
    const toast = useToast();
    const { status, busy, enable, disable } = usePush();

    if (status === "checking" || status === "unsupported") return null;

    if (status === "blocked") {
        return (
            <p className="p-3 rounded-xl bg-gray-100 text-xs sm:text-sm text-gray-600">
                اعلان‌ها در مرورگر شما مسدود است. برای فعال‌سازی، از تنظیمات سایت در مرورگر اجازه نمایش اعلان را بدهید.
            </p>
        );
    }

    if (status === "on") {
        return (
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm text-gray-500">
                <span className="flex items-center gap-1.5 text-green-600">
                    <BellRing className="w-4 h-4" />
                    اعلان مرورگر فعال است
                </span>
                <button onClick={disable} disabled={busy}
                    className="hover:text-[rgb(217,47,74)] transition-colors disabled:opacity-50">
                    غیرفعال‌سازی
                </button>
            </div>
        );
    }

    const handleEnable = async () => {
        if (await enable()) toast.success("اعلان مرورگر فعال شد");
        else toast.warning("فعال‌سازی انجام نشد");
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white
        border border-[rgb(217,47,74)]/30">
            <div className="flex items-start gap-3">
                <span className="shrink-0 w-9 h-9 rounded-full bg-[rgb(217,47,74)]/10 text-[rgb(217,47,74)]
                flex items-center justify-center">
                    <BellRing className="w-4 h-4" />
                </span>
                <div className="space-y-0.5">
                    <p className="text-sm font-bold text-gray-900">اعلان‌ها را از دست نده</p>
                    <p className="text-xs sm:text-sm text-gray-500">
                        پیام‌ها و موجود شدن کالاها را حتی وقتی سایت بسته است ببین.
                    </p>
                </div>
            </div>
            <AppButton size="lg" onClick={handleEnable} loading={busy}>فعال‌سازی</AppButton>
        </div>
    );
}