"use client"

import { useEffect, useState } from "react";
import { useReview } from "@/app/hooks/use-review";
import { useToast } from "@/app/ui/toast";
import { AppButton } from "@/app/ui/button";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { FormField } from "@/app/ui/form-field";

export function ProductReviewManager({ productId }: { productId: number }) {
    const toast = useToast();
    const { getReviews, saveSummary, createStore, loading } = useReview();
    const [summary, setSummary] = useState("");
    const [comment, setComment] = useState("");

    useEffect(() => {
        let active = true;
        getReviews(productId)
            .then((res) => { if (active) setSummary(res.summary); })
            .catch((err: Error) => toast.error(err.message));
        return () => { active = false; };
    }, [productId, getReviews, toast]);

    const run = async (action: () => Promise<unknown>, done?: () => void) => {
        try {
            await action();
            done?.();
            toast.success("ذخیره شد");
        } catch (err) {
            toast.error((err as Error).message);
        }
    };

    return (
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <FormField label="خلاصه نظر کاربران" hint="خالی = حذف">
                <AppTextarea className="w-full" value={summary} onChange={setSummary} />
            </FormField>
            <AppButton size="lg" loading={loading}
                onClick={() => run(() => saveSummary(productId, summary))}>
                ذخیره خلاصه
            </AppButton>
            <FormField label="دیدگاه فروشگاه">
                <AppTextarea className="w-full" value={comment} onChange={setComment} />
            </FormField>
            <AppButton size="lg" loading={loading}
                onClick={() => run(() => createStore(productId, comment), () => setComment(""))}>
                افزودن دیدگاه
            </AppButton>
        </div>
    );
}