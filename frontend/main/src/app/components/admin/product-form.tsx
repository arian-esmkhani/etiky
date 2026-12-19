"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { FilePicker } from "@/app/ui/file-picker";
import { useToast } from "@/app/ui/toast";
import { emptyProductForm, ProductFormValues } from "@/app/lib/product-form-data";
import { AppSelect } from "@/app/ui/select-lable";
import { VARIANT_OPTIONS } from "@/app/lib/product-variant";

interface ProductFormProps {
    mode: 'create' | 'edit';
    initialValues?: ProductFormValues;
    loading?: boolean;
    onSubmit: (values: ProductFormValues, image: File | null, gallery: File[]) => void;
    onCancel: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1">
        <span className="text-sm/5 font-light p-1">{label}</span>
        {children}
        </div>
    );
}

export function ProductForm({
    mode,
    initialValues = emptyProductForm,
    loading = false,
    onSubmit,
    onCancel,
}: ProductFormProps) {
    const toast = useToast();
    const [values, setValues] = useState<ProductFormValues>(initialValues);
    const [image, setImage] = useState<File[]>([]);
    const [gallery, setGallery] = useState<File[]>([]);

    const handleChange = (field: keyof ProductFormValues) => (value: string) =>
        setValues((prev) => ({ ...prev, [field]: value }));

    const validate = (): string | null => {
        const price = Number(values.price);
        const count = Number(values.count);
        const discount = Number(values.discount || 0);

        if (!values.name.trim() || !values.description.trim() || !values.mark.trim()) {
        return "نام، توضیحات و برند الزامی است";
        }
        if (!Number.isInteger(price) || price <= 0) return "قیمت معتبر نیست";
        if (!Number.isInteger(count) || count < 0 || count > 65535) return "موجودی معتبر نیست";
        if (!Number.isInteger(discount) || discount < 0 || discount > 100) return "تخفیف باید بین ۰ تا ۱۰۰ باشد";
        if (mode === 'create' && image.length === 0) return "تصویر اصلی الزامی است";
        const code = values.model_code.trim().toLowerCase();
        if ((code !== "") !== (values.variant !== "")) return "کد مدل و نسخه باید با هم پر شوند";
        if (code && !/^[a-z0-9-]{1,60}$/.test(code)) return "کد مدل فقط شامل حروف انگلیسی، عدد و - باشد";
        return null;
    };

    const handleSubmit = () => {
        const error = validate();
        if (error) {
        toast.warning(error);
        return;
        }
        onSubmit(values, image[0] ?? null, gallery);
    };

    return (
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-4">
            {mode === 'create' ? 'ایجاد محصول جدید' : 'ویرایش محصول'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="نام محصول">
            <AppInput className="w-full" value={values.name} onChange={handleChange('name')} />
            </Field>
            <Field label="برند">
            <AppInput className="w-full" value={values.mark} onChange={handleChange('mark')} />
            </Field>
            <Field label="قیمت">
            <AppInput className="w-full" type="number" value={values.price} onChange={handleChange('price')} />
            </Field>
            <Field label="تخفیف (٪)">
            <AppInput className="w-full" type="number" value={values.discount} onChange={handleChange('discount')} />
            </Field>
            <Field label="موجودی">
            <AppInput className="w-full" type="number" value={values.count} onChange={handleChange('count')} />
            </Field>
            <Field label="تعداد فروش">
            <AppInput className="w-full" type="number" value={values.sales} onChange={handleChange('sales')} />
            </Field>
            <Field label="ویژگی‌ها (با ، جدا کنید)">
            <AppInput className="w-full" value={values.features} onChange={handleChange('features')} />
            </Field>
            <Field label="تگ‌ها (با ، جدا کنید)">
            <AppInput className="w-full" value={values.tags} onChange={handleChange('tags')} />
            </Field>
            <Field label="کد مدل (مشترک بین زنانه، مردانه و ست)">
            <AppInput className="w-full" value={values.model_code} onChange={handleChange('model_code')} />
            </Field>
            <Field label="نسخه">
            <AppSelect className="w-full" value={values.variant} options={VARIANT_OPTIONS}
                onChange={handleChange('variant')} />
            </Field>
            <div className="sm:col-span-2">
            <Field label="توضیحات">
                <AppTextarea className="w-full" value={values.description} onChange={handleChange('description')} />
            </Field>
            </div>
            <FilePicker
            label={mode === 'create' ? 'انتخاب تصویر اصلی' : 'تغییر تصویر اصلی (اختیاری)'}
            files={image}
            onChange={setImage}
            />
            {mode === 'create' && (
            <FilePicker label="انتخاب تصاویر گالری" files={gallery} onChange={setGallery} multiple />
            )}
        </div>

        <div className="flex items-center gap-2 mt-6">
            <AppButton size="lg" onClick={handleSubmit} loading={loading}>
            {mode === 'create' ? 'ایجاد' : 'ذخیره تغییرات'}
            </AppButton>
            <AppButton size="lg" tone="secondary" onClick={onCancel} disabled={loading}>
            انصراف
            </AppButton>
        </div>
        </div>
    );
}