'use client'

import { FormEvent, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { useAuth } from "@/app/hooks/use-auth";
import { useToast } from "@/app/ui/toast";
import { toEnglishDigits } from "@/app/lib/order";

export default function AdminsPage() {
    const toast = useToast();
    const { createAdmin, loading } = useAuth();
    const [number, setNumber] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!/^09\d{9}$/.test(number) || password.length < 8)
            return toast.warning("شماره معتبر و رمز حداقل ۸ کاراکتری وارد کنید");
        try {
            await createAdmin({ number, password });
            toast.success("ادمین ایجاد شد");
            setNumber("");
            setPassword("");
        } catch (err) {
            toast.error((err as Error).message);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-md mx-auto p-6 bg-white rounded-2xl border
        border-gray-100 shadow-sm space-y-4">
            <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">ادمین جدید</h1>
            <FormField label="شماره موبایل">
                <AppInput className="w-full" type="tel" value={number}
                    onChange={(v) => setNumber(toEnglishDigits(v.trim()))} />
            </FormField>
            <FormField label="رمز عبور">
                <AppInput className="w-full" type="password" value={password} onChange={setPassword} />
            </FormField>
            <AppButton size="lg" className="w-full" loading={loading}>ایجاد ادمین</AppButton>
        </form>
    );
}