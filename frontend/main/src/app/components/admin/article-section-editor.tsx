"use client"

import { ReactNode } from "react";
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { AppSelect } from "@/app/ui/select-lable";
import {
    emptyParagraph,
    PARAGRAPH_TAG_OPTIONS,
    ParagraphForm,
    SectionForm,
    TITLE_TAG_OPTIONS,
} from "@/app/lib/article-form-data";
import { ArticleImageField } from "./article-image-field";

interface ArticleSectionEditorProps {
    index: number;
    total: number;
    section: SectionForm;
    onChange: (section: SectionForm) => void;
    onRemove: () => void;
    onMove: (direction: -1 | 1) => void;
    onUpload: (file: File) => Promise<string | null>;
}

function IconButton({ label, onClick, disabled, children }: {
    label: string; onClick: () => void; disabled?: boolean; children: ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 disabled:opacity-30 transition-colors"
        >
            {children}
        </button>
    );
}

export function ArticleSectionEditor({
    index, total, section, onChange, onRemove, onMove, onUpload,
}: ArticleSectionEditorProps) {
    const update = (patch: Partial<SectionForm>) => onChange({ ...section, ...patch });

    const updateParagraph = (key: string, patch: Partial<ParagraphForm>) =>
        update({ paragraphs: section.paragraphs.map((p) => (p.key === key ? { ...p, ...patch } : p)) });

    const removeParagraph = (key: string) =>
        update({ paragraphs: section.paragraphs.filter((p) => p.key !== key) });

    return (
        <div className="p-3 sm:p-4 rounded-xl border border-gray-200 bg-gray-50/60 space-y-3">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-gray-700">
                    بخش {(index + 1).toLocaleString('fa-IR')}
                </span>
                <div className="flex items-center gap-1">
                    <IconButton label="انتقال به بالا" onClick={() => onMove(-1)} disabled={index === 0}>
                        <ChevronUp className="w-4 h-4" />
                    </IconButton>
                    <IconButton label="انتقال به پایین" onClick={() => onMove(1)} disabled={index === total - 1}>
                        <ChevronDown className="w-4 h-4" />
                    </IconButton>
                    <IconButton label="حذف بخش" onClick={onRemove}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                    </IconButton>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
                <AppInput
                    className="w-full flex-1"
                    placeholder="عنوان بخش"
                    value={section.title}
                    onChange={(v) => update({ title: v })}
                />
                <AppSelect
                    className="w-full sm:w-24"
                    value={section.title_tag}
                    options={TITLE_TAG_OPTIONS}
                    onChange={(v) => update({ title_tag: v })}
                />
            </div>

                        {section.paragraphs.map((p) => (
                <div key={p.key} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start">
                    <div className="flex-1 space-y-2">
                        <AppTextarea
                            className="w-full"
                            rows={3}
                            placeholder={p.tag === "a" ? "متن لینک" : "متن پاراگراف"}
                            value={p.text}
                            onChange={(v) => updateParagraph(p.key, { text: v })}
                        />
                        {p.tag === "a" && (
                            <AppInput
                                className="w-full"
                                placeholder="/products/ساعت یا https://..."
                                value={p.link}
                                onChange={(v) => updateParagraph(p.key, { link: v })}
                            />
                        )}
                    </div>
                    <div className="flex sm:flex-col items-center gap-2">
                        <AppSelect
                            className="w-28"
                            value={p.tag}
                            options={PARAGRAPH_TAG_OPTIONS}
                            onChange={(v) => updateParagraph(p.key, { tag: v })}
                        />
                        <label className="flex items-center gap-1 text-xs text-gray-600 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={p.new_line}
                                onChange={(e) => updateParagraph(p.key, { new_line: e.target.checked })}
                                className="accent-[rgb(217,47,74)]"
                            />
                            خط جدید
                        </label>
                        <IconButton label="حذف پاراگراف" onClick={() => removeParagraph(p.key)}>
                            <Trash2 className="w-4 h-4" />
                        </IconButton>
                    </div>
                </div>
            ))}

            <div className="flex flex-wrap items-start gap-3">
                <AppButton
                    tone="secondary"
                    onClick={() => update({ paragraphs: [...section.paragraphs, emptyParagraph()] })}
                >
                    + پاراگراف
                </AppButton>
                <ArticleImageField
                    label="تصویر بخش"
                    value={section.img_url}
                    onChange={(path) => update({ img_url: path })}
                    onUpload={onUpload}
                />
            </div>
        </div>
    );
}