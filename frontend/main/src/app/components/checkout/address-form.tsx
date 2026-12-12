"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { AppSelect } from "@/app/ui/select-lable";
import { FormField } from "@/app/ui/form-field";
import { useToast } from "@/app/ui/toast";
import { PROVINCES, toEnglishDigits, validateAddress } from "@/app/lib/order";
import { Address } from "@/app/types/data-type";

const INPUTS: { key: keyof Address; label: string; numeric?: boolean }[] = [
    { key: "city", label: "شهر" },
    { key: "postal_code", label: "کد پستی", numeric: true },
    { key: "plate", label: "پلاک", numeric: true },
    { key: "unit", label: "واحد (اختیاری)", numeric: true },
    { key: "receiver_name", label: "نام و نام خانوادگی گیرنده" },
    { key: "phone", label: "شماره تماس", numeric: true },
];

const toOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));

interface AddressFormProps {
    initial: Address;
    loading?: boolean;
    onSubmit: (address: Address) => void;
}

export function AddressForm({ initial, loading = false, onSubmit }: AddressFormProps) {
    const toast = useToast();
    const [values, setValues] = useState(initial);
    const set = (key: keyof Address) => (value: string) => setValues((p) => ({ ...p, [key]: value }));

    const handleSubmit = () => {
        const error = validateAddress(values);
        if (error) return toast.warning(error);
        onSubmit(values);
    };

    return (
        <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="استان">
                    <AppSelect className="w-full" value={values.province} onChange={set("province")}
                        options={[{ value: "", label: "انتخاب کنید" }, ...toOptions(PROVINCES)]} />
                </FormField>
                <FormField label="عنوان محل تحویل">
                    <AppSelect className="w-full" value={values.title} onChange={set("title")}
                        options={toOptions(["منزل", "شرکت", "سایر"])} />
                </FormField>
                {INPUTS.map(({ key, label, numeric }) => (
                    <FormField key={key} label={label}>
                        <AppInput className="w-full" value={values[key]}
                            onChange={(v) => set(key)(numeric ? toEnglishDigits(v) : v)} />
                    </FormField>
                ))}
                <FormField label="آدرس" className="sm:col-span-2">
                    <AppTextarea className="w-full" rows={3} value={values.address} onChange={set("address")} />
                </FormField>
            </div>
            <AppButton size="lg" className="w-full" onClick={handleSubmit} loading={loading}>
                تایید و ادامه
            </AppButton>
        </div>
    );
}