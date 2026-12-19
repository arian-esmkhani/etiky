"use client"

import { useState } from "react";
import Image from "next/image";
import { ImageLightbox } from "./image-lightbox";

interface ShippedPhotosProps {
    name: string;
    images: string[];
}

const VISIBLE = 6;

export function ShippedPhotos({ name, images }: ShippedPhotosProps) {
    const [start, setStart] = useState<number | null>(null);
    if (images.length === 0) return null;

    const hidden = images.length - VISIBLE;

    return (
        <section dir="rtl" className="max-w-6xl mx-auto mt-4 p-4 sm:p-6 bg-white rounded-2xl sm:rounded-3xl
        border border-gray-100 shadow-sm space-y-3">
            <div className="flex items-end justify-between gap-3">
                <div className="space-y-0.5">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">عکس‌های ارسالی</h2>
                    <p className="text-xs sm:text-sm text-gray-500">تصاویر واقعی بسته‌هایی که برای مشتریان فرستاده‌ایم</p>
                </div>
                {hidden > 0 && (
                    <button
                        onClick={() => setStart(0)}
                        className="shrink-0 text-xs sm:text-sm text-[rgb(217,47,74)] hover:text-[rgb(250,91,117)] transition-colors"
                    >
                        مشاهده همه ({images.length.toLocaleString('fa-IR')})
                    </button>
                )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 snap-x">
                {images.slice(0, VISIBLE).map((img, i) => {
                    const isLast = hidden > 0 && i === VISIBLE - 1;
                    return (
                        <button
                            key={img}
                            onClick={() => setStart(i)}
                            aria-label={isLast ? "مشاهده همه عکس‌های ارسالی" : "نمایش عکس ارسالی"}
                            className="relative w-28 h-28 sm:w-36 sm:h-36 shrink-0 snap-start rounded-xl overflow-hidden bg-gray-50"
                        >
                            <Image src={"/api" + img} alt={name} fill sizes="144px" loading="lazy" className="object-cover" />
                            {isLast && (
                                <span className="absolute inset-0 bg-black/55 text-white flex items-center
                                justify-center text-lg font-bold">
                                    +{hidden.toLocaleString('fa-IR')}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {start !== null && (
                <ImageLightbox images={images} startIndex={start} title={`عکس ارسالی ${name}`} onClose={() => setStart(null)} />
            )}
        </section>
    );
}