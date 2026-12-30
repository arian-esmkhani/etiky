'use client'

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/app/components/auth/auth-card";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { useAuth } from "@/app/hooks/use-auth";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { useToast } from "@/app/ui/toast";
import { toEnglishDigits } from "@/app/lib/order";
import { ADMIN_FORGOT_PATH, getSafeRedirect } from "@/app/lib/auth";

function AdminLoginContent() {
    const router = useRouter();
    const toast = useToast();
    const from = getSafeRedirect(useSearchParams().get("from"));
    const { setAuthenticated } = useAuthStatus();
    const { adminLogin, loading } = useAuth();
    const [number, setNumber] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        try {
            await adminLogin({ number, password });
            setAuthenticated(true);
            router.replace(from === "/" ? "/admin" : from);
        } catch (err) {
            toast.error((err as Error).message);
        }
    };

    return (
        <AuthCard title="ورود مدیر">
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="شماره موبایل">
                    <AppInput className="w-full" type="tel" value={number}
                        onChange={(v) => setNumber(toEnglishDigits(v.trim()))} />
                </FormField>
                <FormField label="رمز عبور">
                    <AppInput className="w-full" type="password" value={password} onChange={setPassword} />
                </FormField>
                <AppButton size="lg" className="w-full" loading={loading}>ورود</AppButton>
                <Link href={ADMIN_FORGOT_PATH} className="block text-center text-xs text-cyan-900">
                    فراموشی رمز عبور
                </Link>
            </form>
        </AuthCard>
    );
}

export default function AdminLoginPage() {
    return <Suspense fallback={null}><AdminLoginContent /></Suspense>;
}