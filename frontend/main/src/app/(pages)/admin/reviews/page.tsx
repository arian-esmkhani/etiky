'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useReview } from "@/app/hooks/use-review";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { AppButton } from "@/app/ui/button";
import { Pagination } from "@/app/ui/pagination";
import { AdminReviewList } from "@/app/types/data-type";

export default function AdminReviewsPage() {
    const { listReviews, approve, remove, loading } = useReview();
    const { handleError } = useAuthGuard();
    const [query, setQuery] = useState({ pending: true, page: 0 });
    const [data, setData] = useState<AdminReviewList | null>(null);

    useEffect(() => {
        let active = true;
        listReviews(query.pending, query.page)
            .then((res) => {
                if (!active) return;
                if (!res.reviews?.length && query.page > 0) setQuery({ ...query, page: query.page - 1 });
                else setData(res);
            })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [listReviews, handleError, query]);

    const run = async (action: () => Promise<unknown>) => {
        try {
            await action();
            setQuery((q) => ({ ...q }));
        } catch (err) {
            handleError(err);
        }
    };

    return (
        <div dir="rtl" className="max-w-3xl mx-auto px-3 space-y-4 pb-28 md:pb-8">
            <h1 className="text-3xl font-bold text-[rgb(217,47,74)]">دیدگاه‌ها</h1>
            <div className="flex gap-2">
                {[true, false].map((pending) => (
                    <AppButton key={String(pending)} tone={query.pending === pending ? "primary" : "secondary"}
                        onClick={() => setQuery({ pending, page: 0 })}>
                        {pending ? "در انتظار تأیید" : "همه"}
                    </AppButton>
                ))}
            </div>

            {data && !data.reviews?.length && <p className="text-center text-gray-500 py-8">دیدگاهی نیست</p>}

            {data?.reviews?.map((r) => (
                <div key={r.id} className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2">
                    <Link href={`/product/${r.product_id}`} className="font-bold text-sm">{r.product_name}</Link>
                    <p className="text-xs text-gray-500">
                        {r.is_store ? "فروشگاه" : "خریدار"} · {r.number} ·{" "}
                        {new Date(r.created_at).toLocaleDateString("fa-IR")}
                    </p>
                    <p className="text-sm whitespace-pre-line">{r.body}</p>
                    <div className="flex gap-2">
                        {!r.approved && (
                            <AppButton onClick={() => run(() => approve(r.id))} disabled={loading}>تأیید</AppButton>
                        )}
                        <AppButton tone="secondary" onClick={() => run(() => remove(r.id))} disabled={loading}>
                            {r.approved ? "حذف" : "رد و حذف"}
                        </AppButton>
                    </div>
                </div>
            ))}

            <Pagination page={query.page} hasNext={!!data?.has_next} loading={loading}
                onChange={(page) => setQuery((q) => ({ ...q, page }))} />
        </div>
    );
}