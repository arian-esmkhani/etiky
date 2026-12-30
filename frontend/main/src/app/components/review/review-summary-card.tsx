"use client"

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/app/lib/utils";

export function ReviewSummaryCard({ text }: { text: string }) {
    const [open, setOpen] = useState(false);

    return (
        <article className="h-full p-4 rounded-2xl bg-violet-50 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-violet-800">
                <span className="size-8 rounded-xl bg-violet-500 text-white flex items-center justify-center">
                    <Sparkles className="size-4" />
                </span>
                خلاصه نظر کاربران
            </h3>
            <p className={cn("text-sm leading-7 text-gray-700 whitespace-pre-line", !open && "line-clamp-4")}>
                {text}
            </p>
            {text.length > 140 && (
                <button onClick={() => setOpen(!open)} className="text-sm font-bold underline underline-offset-4">
                    {open ? "بستن" : "مشاهده بیشتر"}
                </button>
            )}
        </article>
    );
}