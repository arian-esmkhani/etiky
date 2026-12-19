"use client"

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/app/lib/utils";
import { ImageLightbox } from "./image-lightbox";

interface ProductGalleryProps {
    name: string;
    images: string[];
    selected: string;
    discount: number;
    onSelect: (path: string) => void;
}

const MAX_THUMBS = 5;

export function ProductGallery({ name, images, selected, discount, onSelect }: ProductGalleryProps) {
    const [lightbox, setLightbox] = useState<number | null>(null);

    // With more than MAX_THUMBS images the last slot becomes a "+N" button
    const overflow = images.length > MAX_THUMBS;
    const thumbs = overflow ? images.slice(0, MAX_THUMBS - 1) : images;
    const hidden = images.length - thumbs.length;

    return (
        <div className="space-y-2 sm:space-y-3">
            <button
                type="button"
                onClick={() => setLightbox(Math.max(images.indexOf(selected), 0))}
                aria-label="نمایش بزرگ تصویر"
                className="relative block w-full aspect-4/3 md:aspect-square bg-gray-50 rounded-2xl overflow-hidden cursor-zoom-in"
            >
                <Image
                    src={"/api" + selected}
                    alt={name}
                    fill
                    priority
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                />
                {discount > 0 && (
                    <span className="absolute top-3 right-3 bg-[rgb(217,47,74)] text-white
                    px-2.5 py-1 rounded-full text-xs sm:text-sm font-bold shadow-sm">
                        {discount.toLocaleString('fa-IR')}٪ تخفیف
                    </span>
                )}
            </button>

            {images.length > 1 && (
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {thumbs.map((img) => (
                        <button
                            key={img}
                            onClick={() => onSelect(img)}
                            className={cn(
                                "relative aspect-square rounded-lg sm:rounded-xl overflow-hidden bg-gray-50",
                                "border-2 transition-all duration-200",
                                selected === img
                                    ? "border-[rgb(217,47,74)]"
                                    : "border-transparent opacity-70 hover:opacity-100"
                            )}
                        >
                            <Image src={"/api" + img} alt={name} fill sizes="80px" className="object-cover" />
                        </button>
                    ))}
                    {overflow && (
                        <button
                            onClick={() => setLightbox(thumbs.length)}
                            aria-label="مشاهده همه تصاویر"
                            className="relative aspect-square rounded-lg sm:rounded-xl overflow-hidden bg-gray-50"
                        >
                            <Image src={"/api" + images[thumbs.length]} alt={name} fill sizes="80px" className="object-cover" />
                            <span className="absolute inset-0 bg-black/55 text-white flex flex-col items-center
                            justify-center text-xs sm:text-sm font-bold leading-tight">
                                +{hidden.toLocaleString('fa-IR')}
                                <span className="text-[10px] sm:text-xs font-normal">مشاهده همه</span>
                            </span>
                        </button>
                    )}
                </div>
            )}

            {lightbox !== null && (
                <ImageLightbox images={images} startIndex={lightbox} title={name} onClose={() => setLightbox(null)} />
            )}
        </div>
    );
}