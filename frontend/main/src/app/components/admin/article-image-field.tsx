"use client"

import Image from "next/image";
import { FilePicker } from "@/app/ui/file-picker";

interface ArticleImageFieldProps {
    label: string;
    value: string;
    onChange: (path: string) => void;
    onUpload: (file: File) => Promise<string | null>;
}

// Uploads immediately and stores only the returned storage path
export function ArticleImageField({ label, value, onChange, onUpload }: ArticleImageFieldProps) {
    const handleFiles = async (files: File[]) => {
        if (!files[0]) return;
        const path = await onUpload(files[0]);
        if (path) onChange(path);
    };

    return (
        <div className="flex items-start gap-3">
            {value && (
                <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-100 shrink-0">
                    <Image src={`/api${value}`} alt={label} fill sizes="80px" className="object-cover" />
                    <button
                        onClick={() => onChange("")}
                        aria-label="حذف تصویر"
                        className="absolute top-1 left-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs leading-none"
                    >
                        ×
                    </button>
                </div>
            )}
            <FilePicker label={value ? `تغییر ${label}` : label} files={[]} onChange={handleFiles} />
        </div>
    );
}