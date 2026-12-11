"use client"

import { ReactNode, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { AppSelect } from "@/app/ui/select-lable";
import { FormField } from "@/app/ui/form-field";
import { useToast } from "@/app/ui/toast";
import { ArticleReq, ArticleStatus } from "@/app/types/data-type";
import {
    ArticleFormValues,
    buildArticleReq,
    CANONICAL_OPTIONS,
    emptyArticleForm,
    META_DESCRIPTION_MAX,
    META_TITLE_MAX,
    ROBOTS_OPTIONS,
    SCHEMA_OPTIONS,
    slugify,
    STATUS_OPTIONS,
    validateArticleForm,
} from "@/app/lib/article-form-data";
import { ArticleImageField } from "./article-image-field";
import { ArticleContentEditor } from "./article-content-editor";

interface ArticleFormProps {
    mode: 'create' | 'edit';
    initialValues?: ArticleFormValues;
    loading?: boolean;
    onSubmit: (req: ArticleReq) => void;
    onCancel: () => void;
    onUpload: (file: File) => Promise<string | null>;
}

function FormCard({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-800">{title}</h2>
            {children}
        </div>
    );
}

const counter = (value: string, max: number) =>
    `${[...value].length.toLocaleString('fa-IR')} / ${max.toLocaleString('fa-IR')}`;

export function ArticleForm({
    mode, initialValues, loading = false, onSubmit, onCancel, onUpload,
}: ArticleFormProps) {
    const toast = useToast();
    const [values, setValues] = useState<ArticleFormValues>(initialValues ?? emptyArticleForm);

    const set = <K extends keyof ArticleFormValues>(field: K) => (value: ArticleFormValues[K]) =>
        setValues((prev) => ({ ...prev, [field]: value }));

    const handleSubmit = () => {
        const error = validateArticleForm(values);
        if (error) {
            toast.warning(error);
            return;
        }
        onSubmit(buildArticleReq(values));
    };

    return (
        <div className="space-y-4">
            <FormCard title={mode === 'create' ? 'ایجاد مقاله جدید' : 'ویرایش مقاله'}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="عنوان مقاله (H1)" className="sm:col-span-2">
                        <AppInput className="w-full" value={values.title} onChange={set('title')} />
                    </FormField>
                    <FormField label="اسلاگ (آدرس صفحه)">
                        <div className="flex items-center gap-2">
                            <AppInput className="w-full" value={values.slug} onChange={set('slug')} />
                            <AppButton tone="secondary" onClick={() => set('slug')(slugify(values.title))}>
                                از عنوان
                            </AppButton>
                        </div>
                    </FormField>
                    <FormField label="وضعیت">
                        <AppSelect
                            className="w-full"
                            value={values.status}
                            options={STATUS_OPTIONS}
                            onChange={(v) => set('status')(v as ArticleStatus)}
                        />
                    </FormField>
                    <FormField label="تاریخ انتشار" hint="خالی = همین الان">
                        <AppInput
                            className="w-full"
                            type="datetime-local"
                            value={values.published_at}
                            onChange={set('published_at')}
                        />
                    </FormField>
                    <FormField label="تگ‌ها (با ، جدا کنید)">
                        <AppInput className="w-full" value={values.tags} onChange={set('tags')} />
                    </FormField>
                    <FormField label="مقدمه / خلاصه" className="sm:col-span-2">
                        <AppTextarea className="w-full" value={values.description} onChange={set('description')} />
                    </FormField>
                </div>
            </FormCard>

            <FormCard title="رسانه">
                <ArticleImageField
                    label="تصویر کاور"
                    value={values.img_url}
                    onChange={set('img_url')}
                    onUpload={onUpload}
                />
                <FormField label="آدرس ویدیو (اختیاری)">
                    <AppInput className="w-full" value={values.video_url} onChange={set('video_url')} />
                </FormField>
            </FormCard>

            <FormCard title="سئو">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="متا تایتل" hint={counter(values.meta_title, META_TITLE_MAX)}>
                        <AppInput className="w-full" value={values.meta_title} onChange={set('meta_title')} />
                    </FormField>
                    <FormField label="Meta Robots">
                        <AppSelect
                            className="w-full"
                            value={values.meta_robots}
                            options={ROBOTS_OPTIONS}
                            onChange={set('meta_robots')}
                        />
                    </FormField>
                    <FormField
                        label="متا دیسکریپشن"
                        hint={counter(values.meta_description, META_DESCRIPTION_MAX)}
                        className="sm:col-span-2"
                    >
                        <AppTextarea
                            className="w-full"
                            rows={3}
                            value={values.meta_description}
                            onChange={set('meta_description')}
                        />
                    </FormField>
                    <FormField label="نوع Schema">
                        <AppSelect
                            className="w-full"
                            value={values.schema_type}
                            options={SCHEMA_OPTIONS}
                            onChange={set('schema_type')}
                        />
                    </FormField>
                    <FormField label="Canonical">
                        <AppSelect
                            className="w-full"
                            value={values.canonical_mode}
                            options={CANONICAL_OPTIONS}
                            onChange={set('canonical_mode')}
                        />
                    </FormField>
                    {values.canonical_mode === "custom" && (
                        <FormField label="آدرس Canonical" className="sm:col-span-2">
                            <AppInput className="w-full" value={values.canonical_url} onChange={set('canonical_url')} />
                        </FormField>
                    )}
                    <FormField label="عنوان در Breadcrumb" hint="خالی = عنوان مقاله">
                        <AppInput className="w-full" value={values.breadcrumb_title} onChange={set('breadcrumb_title')} />
                    </FormField>
                    <FormField label="والد Breadcrumb (مثلاً: مقالات)">
                        <AppInput className="w-full" value={values.breadcrumb_parent} onChange={set('breadcrumb_parent')} />
                    </FormField>
                    <FormField label="آدرس والد Breadcrumb" className="sm:col-span-2">
                        <AppInput className="w-full" value={values.breadcrumb_url} onChange={set('breadcrumb_url')} />
                    </FormField>
                </div>
            </FormCard>

            <FormCard title="Open Graph (اشتراک‌گذاری در شبکه‌های اجتماعی)">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="عنوان OG" hint="خالی = متا تایتل">
                        <AppInput className="w-full" value={values.og_title} onChange={set('og_title')} />
                    </FormField>
                    <FormField label="توضیحات OG" hint="خالی = متا دیسکریپشن">
                        <AppInput className="w-full" value={values.og_description} onChange={set('og_description')} />
                    </FormField>
                </div>
                <ArticleImageField
                    label="تصویر OG"
                    value={values.og_image}
                    onChange={set('og_image')}
                    onUpload={onUpload}
                />
            </FormCard>

            <FormCard title="محتوای مقاله">
                <ArticleContentEditor sections={values.sections} onChange={set('sections')} onUpload={onUpload} />
            </FormCard>

            <div className="sticky bottom-16 md:bottom-2 z-10 flex items-center gap-2 p-3 bg-white/90
            backdrop-blur rounded-2xl border border-gray-100 shadow-sm">
                <AppButton size="lg" onClick={handleSubmit} loading={loading}>
                    {mode === 'create' ? 'ایجاد مقاله' : 'ذخیره تغییرات'}
                </AppButton>
                <AppButton size="lg" tone="secondary" onClick={onCancel} disabled={loading}>
                    انصراف
                </AppButton>
            </div>
        </div>
    );
}