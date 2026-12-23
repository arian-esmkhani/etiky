"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { Banner } from "@/app/lib/site";

interface BannerFormProps {
    initial: Banner;
    loading?: boolean;
    onSubmit: (banner: Banner) => void;
}

export function BannerForm({ initial, loading = false, onSubmit }: BannerFormProps) {
    const [values, setValues] = useState(initial);

    return (
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <FormField label="متن بنر" hint="**متن** = پررنگ، خالی = مخفی">
                <AppInput className="w-full" value={values.text}
                    onChange={(text) => setValues((p) => ({ ...p, text }))} />
            </FormField>
            <FormField label="لینک بنر (اختیاری)">
                <AppInput className="w-full" value={values.link}
                    onChange={(link) => setValues((p) => ({ ...p, link }))} />
            </FormField>
            <AppButton size="lg" loading={loading} onClick={() => onSubmit(values)}>ذخیره بنر</AppButton>
        </div>
    );
}