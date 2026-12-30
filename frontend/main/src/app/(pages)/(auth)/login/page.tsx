'use client'

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/app/components/auth/auth-card";
import { PhoneStep } from "@/app/components/auth/phone-step";
import { CodeStep } from "@/app/components/auth/code-step";
import { useAuth } from "@/app/hooks/use-auth";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { useToast } from "@/app/ui/toast";
import { getSafeRedirect } from "@/app/lib/auth";

function LoginContent() {
    const router = useRouter();
    const toast = useToast();
    const redirectTo = getSafeRedirect(useSearchParams().get("from"));
    const { setAuthenticated } = useAuthStatus();
    const { requestOtp, verifyOtp, loading } = useAuth();
    const [number, setNumber] = useState("");
    const [seconds, setSeconds] = useState<number | null>(null); // null = phone step
    const [remember, setRemember] = useState(false);

    const send = async (value: string): Promise<number | null> => {
        try {
            const { retry_after } = await requestOtp(value);
            setNumber(value);
            setSeconds(retry_after);
            return retry_after;
        } catch (err) {
            toast.error((err as Error).message);
            return null;
        }
    };

    const verify = async (code: string) => {
        try {
            await verifyOtp(number, code, remember);
            setAuthenticated(true);
            toast.success("خوش آمدید!");
            router.replace(redirectTo);
        } catch (err) {
            toast.error((err as Error).message);
        }
    };

    return (
        <AuthCard title="ورود">
            {seconds === null ? (
                <PhoneStep initial={number} loading={loading} onSubmit={send} />
            ) : (
                <CodeStep number={number} seconds={seconds} loading={loading} submitLabel="ورود"
                    onSubmit={verify} onResend={() => send(number)} onEdit={() => setSeconds(null)}>
                    <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                        <input type="checkbox" checked={remember} className="accent-[rgb(217,47,74)]"
                            onChange={(e) => setRemember(e.target.checked)} />
                        مرا به خاطر بسپار
                    </label>
                </CodeStep>
            )}
        </AuthCard>
    );
}

export default function LoginPage() {
    return <Suspense fallback={null}><LoginContent /></Suspense>;
}