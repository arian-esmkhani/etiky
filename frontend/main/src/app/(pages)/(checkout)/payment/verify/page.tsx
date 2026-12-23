'use client'

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { usePayment } from "@/app/hooks/use-payment";
import { VerifyRes } from "@/app/types/data-type";
import { useToast } from "@/app/ui/toast";

function VerifyContent() {
    const searchParams = useSearchParams();
    const toast = useToast();
    const { verifyPayment } = usePayment();
    const [result, setResult] = useState<VerifyRes | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const hasVerified = useRef(false);

    useEffect(() => {
        // Prevents double verify in React strict mode
        if (hasVerified.current) return;
        hasVerified.current = true;

        const authority = searchParams.get("Authority") || "";
        const status = searchParams.get("Status") || "";

        const run = async () => {
            try {
                const data = await verifyPayment(authority, status);
                setResult(data);
            } catch (err) {
                toast.error(err instanceof Error ? err.message : "خطا در تأیید پرداخت");
            } finally {
                setIsLoading(false);
            }
        };

        run();
    }, [searchParams, verifyPayment, toast]);

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
                <p className="text-gray-500">در حال تأیید پرداخت...</p>
            </div>
        );
    }

    const success = result?.success === true;

    return (
        <div dir="rtl" className="min-h-[60vh] flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                {success ? (
                    <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-4" />
                ) : (
                    <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
                )}
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    {success ? "پرداخت موفق بود" : "پرداخت ناموفق بود"}
                </h1>
                {success && result?.ref_id ? (
                    <p className="text-gray-500 mb-6">
                        کد رهگیری: {result.ref_id.toLocaleString('fa-IR')}
                    </p>
                ) : (
                    <p className="text-gray-500 mb-6">
                        {success ? "سفارش شما ثبت شد" : "در صورت کسر وجه، مبلغ تا ۷۲ ساعت به حساب شما بازمی‌گردد"}
                    </p>
                )}
                <Link
                    href={success ? "/" : "/cart"}
                    className="inline-block bg-[rgb(217,47,74)] hover:bg-[rgb(214,42,71)]
                    text-white font-semibold py-3 px-8 rounded-xl transition-colors"
                >
                    {success ? "بازگشت به فروشگاه" : "بازگشت به سبد خرید"}
                </Link>
            </div>
        </div>
    );
}

export default function PaymentVerifyPage() {
    return (
        <Suspense fallback={null}>
            <VerifyContent />
        </Suspense>
    );
}