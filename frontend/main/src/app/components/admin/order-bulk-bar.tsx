"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";

interface OrderBulkBarProps {
    ids: number[];
    paidCount: number;
    loading?: boolean;
    onPrepare: () => Promise<void>;
    onClear: () => void;
}

const fa = (n: number) => n.toLocaleString('fa-IR');

export function OrderBulkBar({ ids, paidCount, loading = false, onPrepare, onClear }: OrderBulkBarProps) {
    const [confirming, setConfirming] = useState(false);

    const handlePrepare = async () => {
        await onPrepare();
        setConfirming(false);
    };

    return (
        <div className="sticky bottom-16 md:bottom-2 z-10 flex flex-wrap items-center gap-2 p-3 bg-white/90
        backdrop-blur rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-sm text-gray-700">{fa(ids.length)} سفارش انتخاب شده</span>

            {confirming ? (
                <>
                    <span className="text-sm text-red-600">
                        {fa(paidCount)} سفارش پرداخت‌شده به «در حال آماده‌سازی» برود؟
                    </span>
                    <AppButton onClick={handlePrepare} loading={loading}>بله</AppButton>
                    <AppButton tone="secondary" onClick={() => setConfirming(false)} disabled={loading}>انصراف</AppButton>
                </>
            ) : (
                <>
                    <a
                        href={`/admin/order/print?ids=${ids.join(",")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-md px-2 py-1.5 text-sm font-medium bg-white
                        text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors"
                    >
                        چاپ برگه ارسال
                    </a>
                    <AppButton onClick={() => setConfirming(true)} disabled={paidCount === 0 || loading}>
                        شروع آماده‌سازی ({fa(paidCount)})
                    </AppButton>
                    <AppButton tone="secondary" onClick={onClear}>لغو انتخاب</AppButton>
                </>
            )}
        </div>
    );
}