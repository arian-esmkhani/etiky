"use client"

import { useState } from "react";
import Image from "next/image";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { FilePicker } from "@/app/ui/file-picker";
import { useToast } from "@/app/ui/toast";
import { Slide, siteImage } from "@/app/lib/site";

const MAX_BYTES = 1.4 * 1024 * 1024; // Fiber BodyLimit is 1.5MB

interface SlideEditorProps {
    slide?: Slide; // omitted = new slide
    loading?: boolean;
    onSave: (data: FormData, id?: number) => Promise<boolean>;
    onDelete?: (id: number) => void;
}

export function SlideEditor({ slide, loading = false, onSave, onDelete }: SlideEditorProps) {
    const toast = useToast();
    const [link, setLink] = useState(slide?.link ?? "");
    const [files, setFiles] = useState<File[]>([]);

    const handleSave = async () => {
        const file = files[0];
        if (!link.trim() || (!slide && !file)) return toast.warning("لینک و تصویر را وارد کنید");
        if (file && file.size > MAX_BYTES) return toast.warning("حجم تصویر باید کمتر از ۱.۴ مگابایت باشد");

        const data = new FormData();
        data.append("link", link.trim());
        if (file) data.append("image", file);

        if (await onSave(data, slide?.id)) {
            setFiles([]);
            if (!slide) setLink("");
        }
    };

    return (
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3">
            {slide && (
                <div className="relative w-full aspect-3/1 rounded-xl overflow-hidden bg-gray-50">
                    <Image src={siteImage(slide.image)} alt="" fill sizes="768px" className="object-cover" />
                </div>
            )}
            <AppInput className="w-full" placeholder="لینک مثل /discounts" value={link} onChange={setLink} />
            <FilePicker label={slide ? "تغییر تصویر" : "انتخاب تصویر"} files={files} onChange={setFiles} />
            <div className="flex gap-2">
                <AppButton size="lg" loading={loading} onClick={handleSave}>
                    {slide ? "ذخیره" : "افزودن اسلاید"}
                </AppButton>
                {slide && onDelete && (
                    <AppButton size="lg" tone="secondary" disabled={loading}
                        onClick={() => onDelete(slide.id)}>
                        حذف
                    </AppButton>
                )}
            </div>
        </div>
    );
}