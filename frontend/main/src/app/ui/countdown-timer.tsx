"use client"

import { useDailyCountdown } from "../hooks/use-daily-countdown";
import { cn } from "../lib/utils";

const pad = (n: number) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2 });

export function CountdownTimer({ className }: { className?: string }) {
    const left = useDailyCountdown();
    const parts = left === null
        ? ["––", "––", "––"]
        : [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60].map(pad);

    return (
        <div role="timer" aria-label="زمان باقی‌مانده تخفیف" dir="ltr"
            className={cn("flex items-center gap-0.5 sm:gap-1 font-bold tabular-nums", className)}>
            {parts.map((part, i) => (
                <span key={i} className="flex items-center gap-0.5 sm:gap-1">
                    {i > 0 && <span className="opacity-60">:</span>}
                    <span className="min-w-5 sm:min-w-8 py-0.5 sm:py-1 text-center rounded-md
                    bg-white text-[rgb(217,47,74)] shadow-sm text-[11px] sm:text-base">
                        {part}
                    </span>
                </span>
            ))}
        </div>
    );
}