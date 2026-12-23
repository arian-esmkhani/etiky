'use client'

import { Suspense, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { LoginDto } from "@/app/types/data-type";
import Image from "next/image";
import { useAuth } from "@/app/hooks/use-auth";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/app/ui/toast";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { buildAuthUrl, getSafeRedirect, SIGNUP_PATH } from "@/app/lib/auth";

function LoginContent() {
    const toast = useToast();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setAuthenticated } = useAuthStatus();
    const { login, loading: hookLoading } = useAuth();
    const [formData, setFormData] = useState<LoginDto>({
        number: '',
        password: '',
    });

    const redirectTo = getSafeRedirect(searchParams.get('from'));

    const handleChange = (value: string, field: keyof LoginDto): void => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = async (): Promise<void> => {
        if (!formData.number || !formData.password) {
            toast.warning('لطفاً همه فیلدها را پر کنید');
            return;
        }
        try {
            const result = await login(formData.number, formData.password);
            if (result) {
                setAuthenticated(true); // Nav updates immediately, no refresh needed
                toast.success('خوش آمدید!');
                router.replace(redirectTo);
            }
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "مشکل در ورود");
        }
    };

    return(
        <div className="mx-auto w-[36vw] h-144
        flex justify-center p-3 rounded-4xl mt-20 shadow-xl/30
        bg-[rgba(240,221,224,0.19)]">
            <div className="p-14 flex flex-col">
                <div className="ml-12 sm:ml-14 text-black/90">
                    <Image 
                        src="/etiky.svg" 
                        alt="etiky" 
                        width={113} 
                        height={30} 
                        priority
                    />
                </div>
                <div className="py-16">
                    <div className="pt-6">
                        <span className="text-sm/5 font-serif font-light p-1">شماره موبایل</span>
                        <AppInput
                        onChange={(value) => handleChange(value, 'number')}
                        value={formData.number}/>
                    </div>
                    <div className="pt-9">
                        <span className="text-sm/5 font-serif font-light p-1">رمز عبور</span>
                        <AppInput
                        onChange={(value) => handleChange(value, 'password')}
                        value={formData.password}
                        type="password"/>
                    </div>
                </div>
                <AppButton className="mx-1" size="lg" onClick={handleSubmit} disabled={hookLoading}>
                    {hookLoading ? 'در حال ورود...' : 'ورود'}
                </AppButton>                
                <span className="pt-8 pl-3">حساب کاربری ندارید؟<Link href={buildAuthUrl(SIGNUP_PATH, redirectTo)} className="text-cyan-900">  ثبت نام</Link></span>
            </div>
        </div>
    )
}

export default function Login() {
    return (
        <Suspense fallback={null}>
            <LoginContent />
        </Suspense>
    );
}