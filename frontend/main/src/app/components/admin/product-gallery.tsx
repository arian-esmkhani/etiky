"use client"

import { useState } from "react";
import Image from "next/image";
import { AppButton } from "@/app/ui/button";
import { FilePicker } from "@/app/ui/file-picker";

interface ProductGalleryProps {
    images: string[];
    loading?: boolean;
    title?: string;
    onAdd: (files: File[]) => Promise<boolean>;
    onRemove: (path: string) => void;
}


export function ProductGallery({ images, loading = false, title = "گالری تصاویر", onAdd, onRemove }: ProductGalleryProps) {
    const [files, setFiles] = useState<File[]>([]);

    const handleAdd = async () => {
        if (files.length === 0) return;
        if (await onAdd(files)) setFiles([]);
    };

    return (
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4">{title}</h2>

        {(images ?? []).length === 0 ? (
            <p className="text-sm text-gray-500 mb-4">تصویری در گالری وجود ندارد</p>
        ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mb-4">
            {images.map((path) => (
                <div key={path} className="relative group rounded-lg overflow-hidden border border-gray-100">
                <Image
                    src={`/api${path}`}
                    alt="gallery"
                    width={140}
                    height={140}
                    className="w-full aspect-square object-cover"
                />
                <button
                    onClick={() => onRemove(path)}
                    disabled={loading}
                    className="absolute top-1 left-1 w-6 h-6 rounded-full bg-red-600 text-white text-sm
                    leading-none opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity
                    disabled:opacity-50"
                    aria-label="حذف تصویر"
                >
                    ×
                </button>
                </div>
            ))}
            </div>
        )}

        <div className="flex flex-wrap items-start gap-2">
            <FilePicker label="انتخاب تصاویر جدید" files={files} onChange={setFiles} multiple />
            <AppButton size="lg" onClick={handleAdd} loading={loading} disabled={files.length === 0}>
            افزودن به گالری
            </AppButton>
        </div>
        </div>
    );
}