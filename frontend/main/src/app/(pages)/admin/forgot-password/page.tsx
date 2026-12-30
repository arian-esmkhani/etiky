'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthCard } from "@/app/components/auth/auth-card";
import { PhoneStep } from "@/app/components/auth/phone-step";
import { CodeStep } from "@/app/components/auth/code-step";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { useAuth } from "@/app/hooks/use-auth";
import { useToast } from "@/app/ui/toast";
import { ADMIN_LOGIN_PATH } from "@/app/lib/auth";

export default function ForgotPasswordPage() {
    const router = useRouter();
    const toast = useToast();
    const { forgotPassword, resetPassword, loading } = useAuth();
    const [number, setNumber] = useState("");
    const [seconds, setSeconds] = useState<number | null>(null);
    const [password, setPassword] = useState("");

    const send = async (value: string): Promise<number | null> => {
        try {
            const { retry_after } = await forgotPassword(value);
            setNumber(value);
            setSeconds(retry_after);
            return retry_after;
        } catch (err) {
            toast.error((err as Error).message);
            return null;
        }
    };

    const reset = async (code: string) => {
        if (password.length < 8) return toast.warning("رمز عبور حداقل ۸ کاراکتر باشد");
        try {
            await resetPassword(number, code, password);
            toast.success("رمز عبور تغییر کرد");
            router.replace(ADMIN_LOGIN_PATH);
        } catch (err) {
            toast.error((err as Error).message);
        }
    };

    return (
        <AuthCard title="بازیابی رمز مدیر">
            {seconds === null ? (
                <PhoneStep initial={number} loading={loading} onSubmit={send} />
            ) : (
                <CodeStep number={number} seconds={seconds} loading={loading} submitLabel="تغییر رمز"
                    onSubmit={reset} onResend={() => send(number)} onEdit={() => setSeconds(null)}>
                    <FormField label="رمز عبور جدید">
                        <AppInput className="w-full" type="password" value={password} onChange={setPassword} />
                    </FormField>
                </CodeStep>
            )}
        </AuthCard>
    );
}