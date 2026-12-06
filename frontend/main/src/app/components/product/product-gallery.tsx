"use client"

import Image from "next/image";
import { cn } from "@/app/lib/utils";

interface ProductGalleryProps {
    name: string;
    images: string[];
    selected: string;
    discount: number;
    onSelect: (path: string) => void;
}

export function ProductGallery({ name, images, selected, discount, onSelect }: ProductGalleryProps) {
    return (
        <div className="space-y-2 sm:space-y-3">
            <div className="relative w-full aspect-4/3 md:aspect-square bg-gray-50 rounded-2xl overflow-hidden">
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
            </div>

            {images.length > 1 && (
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {images.slice(0, 5).map((img) => (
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
                            <Image
                                src={"/api" + img}
                                alt={name}
                                fill
                                sizes="80px"
                                className="object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}