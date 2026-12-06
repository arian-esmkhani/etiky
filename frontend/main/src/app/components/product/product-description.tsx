"use client"

import { useState } from "react";
import { cn } from "@/app/lib/utils";

const COLLAPSE_LIMIT = 140;

export function ProductDescription({ text }: { text: string }) {
    const [open, setOpen] = useState(false);
    const isLong = text.length > COLLAPSE_LIMIT;

    return (
        <div className="border-t border-gray-100 pt-4">
            <h2 className="text-sm font-semibold text-gray-800 mb-2">توضیحات</h2>
            <p className={cn(
                "text-[13px] sm:text-sm leading-6 sm:leading-7 text-gray-500 whitespace-pre-line",
                !open && isLong && "line-clamp-3"
            )}>
                {text}
            </p>
            {isLong && (
                <button
                    onClick={() => setOpen((prev) => !prev)}
                    className="mt-1.5 text-xs font-medium text-[rgb(217,47,74)]
                    hover:text-[rgb(250,91,117)] transition-colors"
                >
                    {open ? "بستن" : "مشاهده بیشتر"}
                </button>
            )}
        </div>
    );
}