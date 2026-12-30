"use client"

import { FormEvent, ReactNode, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { useCountdown } from "@/app/hooks/use-countdown";
import { toEnglishDigits } from "@/app/lib/order";

interface CodeStepProps {
    number: string;
    seconds: number;
    loading?: boolean;
    submitLabel: string;
    children?: ReactNode; // extra fields (remember me, new password)
    onSubmit: (code: string) => void;
    onResend: () => Promise<number | null>;
    onEdit: () => void;
}

const fa = (n: number) => n.toLocaleString("fa-IR", { minimumIntegerDigits: 2 });
const link = "text-xs text-[rgb(217,47,74)] disabled:text-gray-400";

export function CodeStep({
    number, seconds, loading, submitLabel, children, onSubmit, onResend, onEdit,
}: CodeStepProps) {
    const [code, setCode] = useState("");
    const [left, setLeft] = useCountdown(seconds);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (code.length === 5) onSubmit(code);
    };

    const resend = async () => {
        const next = await onResend();
        if (next) { setCode(""); setLeft(next); }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label={`کد ارسال‌شده به ${number}`}>
                <AppInput className="w-full" type="tel" value={code} placeholder="کد ۵ رقمی"
                    onChange={(v) => setCode(toEnglishDigits(v).replace(/\D/g, "").slice(0, 5))} />
            </FormField>
            {children}
            <AppButton size="lg" className="w-full" loading={loading} disabled={code.length !== 5}>
                {submitLabel}
            </AppButton>
            <div className="flex justify-between">
                <button type="button" onClick={onEdit} className={link}>اصلاح شماره</button>
                <button type="button" onClick={resend} disabled={left > 0 || loading} className={link}>
                    {left > 0 ? `ارسال مجدد تا ${fa(Math.floor(left / 60))}:${fa(left % 60)}` : "ارسال مجدد کد"}
                </button>
            </div>
        </form>
    );
}