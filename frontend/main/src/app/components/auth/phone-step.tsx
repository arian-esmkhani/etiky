"use client"

import { FormEvent, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { useToast } from "@/app/ui/toast";
import { toEnglishDigits } from "@/app/lib/order";

interface PhoneStepProps {
    initial?: string;
    loading?: boolean;
    onSubmit: (number: string) => void;
}

export function PhoneStep({ initial = "", loading, onSubmit }: PhoneStepProps) {
    const toast = useToast();
    const [number, setNumber] = useState(initial);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!/^09\d{9}$/.test(number)) return toast.warning("شماره موبایل معتبر نیست");
        onSubmit(number);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="شماره موبایل">
                <AppInput className="w-full" type="tel" value={number}
                    onChange={(v) => setNumber(toEnglishDigits(v.trim()))} />
            </FormField>
            <AppButton size="lg" className="w-full" loading={loading}>دریافت کد تأیید</AppButton>
        </form>
    );
}