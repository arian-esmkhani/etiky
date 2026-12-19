"use client"

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/app/lib/utils";

interface ImageLightboxProps {
    images: string[];
    startIndex?: number;
    title: string;
    onClose: () => void;
}

const SWIPE_MIN = 50;

// Fullscreen viewer: arrows, keyboard (Esc, left/right), swipe and a thumbnail strip
export function ImageLightbox({ images, startIndex = 0, title, onClose }: ImageLightboxProps) {
    const [index, setIndex] = useState(startIndex);
    const touchX = useRef<number | null>(null);
    const total = images.length;

    // RTL: "next" moves to the left
    const go = useCallback((step: number) => setIndex((i) => (i + step + total) % total), [total]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowLeft") go(1);
            else if (e.key === "ArrowRight") go(-1);
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKey);
        };
    }, [go, onClose]);

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchX.current === null || total < 2) return;
        const diff = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(diff) >= SWIPE_MIN) go(diff < 0 ? 1 : -1);
    };

    const arrow = "absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 " +
        "flex items-center justify-center text-gray-700 hover:bg-white transition-colors";

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-60 bg-black/90 flex flex-col"
            onClick={onClose}
        >
            <div className="flex items-center justify-between p-3 text-white" dir="rtl">
                <span className="text-sm">{(index + 1).toLocaleString('fa-IR')} / {total.toLocaleString('fa-IR')}</span>
                <button onClick={onClose} aria-label="بستن" className="p-1.5 rounded-full hover:bg-white/20 transition-colors">
                    <X className="w-6 h-6" />
                </button>
            </div>

            <div
                className="relative flex-1 min-h-0"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
                onTouchEnd={handleTouchEnd}
            >
                <Image
                    key={images[index]}
                    src={"/api" + images[index]}
                    alt={title}
                    fill
                    priority
                    sizes="100vw"
                    className="object-contain"
                />
                {total > 1 && (
                    <>
                        <button onClick={() => go(-1)} aria-label="قبلی" className={cn(arrow, "right-3")}>
                            <ChevronRight className="w-5 h-5" />
                        </button>
                        <button onClick={() => go(1)} aria-label="بعدی" className={cn(arrow, "left-3")}>
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                    </>
                )}
            </div>

            {total > 1 && (
                <div
                    className="flex gap-2 overflow-x-auto p-3 justify-start sm:justify-center"
                    dir="rtl"
                    onClick={(e) => e.stopPropagation()}
                >
                    {images.map((img, i) => (
                        <button
                            key={img}
                            onClick={() => setIndex(i)}
                            aria-label={`تصویر ${i + 1}`}
                            className={cn(
                                "relative w-14 h-14 shrink-0 rounded-lg overflow-hidden border-2 transition-opacity",
                                i === index ? "border-white" : "border-transparent opacity-60 hover:opacity-100"
                            )}
                        >
                            <Image src={"/api" + img} alt="" fill sizes="56px" loading="lazy" className="object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}