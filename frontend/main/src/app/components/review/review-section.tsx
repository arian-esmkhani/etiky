"use client"

import { useEffect, useState } from "react";
import { useReview } from "@/app/hooks/use-review";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { useToast } from "@/app/ui/toast";
import { AppButton } from "@/app/ui/button";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { ProductReviews } from "@/app/types/data-type";
import { ReviewSlider } from "./review-slider";

export function ReviewSection({ productId }: { productId: number }) {
    const toast = useToast();
    const { isAuthenticated } = useAuthStatus();
    const { getReviews, getEligibility, createReview, loading } = useReview();
    const [data, setData] = useState<ProductReviews | null>(null);
    const [canReview, setCanReview] = useState(false);
    const [text, setText] = useState("");

    useEffect(() => {
        let active = true;
        getReviews(productId).then((res) => { if (active) setData(res); }).catch(() => {});
        return () => { active = false; };
    }, [productId, getReviews]);

    useEffect(() => {
        if (!isAuthenticated) return;
        let active = true;
        getEligibility(productId)
            .then((res) => { if (active) setCanReview(res.can_review); })
            .catch(() => {});
        return () => { active = false; };
    }, [productId, isAuthenticated, getEligibility]);

    const submit = async () => {
        if (text.trim().length < 3) return toast.warning("متن نظر خیلی کوتاه است");
        try {
            await createReview(productId, text);
            setCanReview(false);
            toast.success("نظر شما پس از تأیید نمایش داده می‌شود");
        } catch (err) {
            toast.error((err as Error).message);
        }
    };

    const hasSlides = !!data && (!!data.summary || !!data.reviews?.length);
    const showForm = canReview && isAuthenticated;
    if (!hasSlides && !showForm) return null;

    return (
        <section dir="rtl" className="max-w-6xl mx-auto mt-4 p-4 sm:p-6 bg-white rounded-2xl
        border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-gray-900">دیدگاه کاربران</h2>
            {hasSlides && <ReviewSlider {...data} />}
            {showForm && (
                <div className="space-y-2">
                    <AppTextarea className="w-full" rows={3} value={text} onChange={setText}
                        placeholder="دیدگاه خود را درباره این کالا بنویسید" />
                    <AppButton size="lg" onClick={submit} loading={loading}>ثبت دیدگاه</AppButton>
                </div>
            )}
        </section>
    );
}