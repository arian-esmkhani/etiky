"use client"

import { AppButton } from "@/app/ui/button";
import { emptySection, SectionForm } from "@/app/lib/article-form-data";
import { ArticleSectionEditor } from "./article-section-editor";

interface ArticleContentEditorProps {
    sections: SectionForm[];
    onChange: (sections: SectionForm[]) => void;
    onUpload: (file: File) => Promise<string | null>;
}

export function ArticleContentEditor({ sections, onChange, onUpload }: ArticleContentEditorProps) {
    const replace = (key: string, next: SectionForm) =>
        onChange(sections.map((s) => (s.key === key ? next : s)));

    const remove = (key: string) => onChange(sections.filter((s) => s.key !== key));

    const move = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= sections.length) return;
        const next = [...sections];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    };

    return (
        <div className="space-y-3">
            {sections.length === 0 && (
                <p className="text-sm text-gray-500">هنوز بخشی اضافه نشده است</p>
            )}

            {sections.map((section, i) => (
                <ArticleSectionEditor
                    key={section.key}
                    index={i}
                    total={sections.length}
                    section={section}
                    onChange={(next) => replace(section.key, next)}
                    onRemove={() => remove(section.key)}
                    onMove={(direction) => move(i, direction)}
                    onUpload={onUpload}
                />
            ))}

            <AppButton tone="secondary" onClick={() => onChange([...sections, emptySection()])}>
                + بخش جدید
            </AppButton>
        </div>
    );
}