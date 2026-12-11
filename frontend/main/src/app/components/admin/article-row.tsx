"use client"

import { useState } from "react";
import Link from "next/link";
import { AppButton } from "@/app/ui/button";
import { ArticleSummaryDto } from "@/app/types/data-type";
import { cn } from "@/app/lib/utils";

export interface ArticleRowActions {
    onEdit: (id: number) => void;
    onSoftDelete: (id: number) => void;
    onRestore: (id: number) => void;
    onHardDelete: (id: number) => void;
}

interface ArticleRowProps {
    article: ArticleSummaryDto;
    loading?: boolean;
    actions: ArticleRowActions;
}

function StatusBadge({ article }: { article: ArticleSummaryDto }) {
    const [label, style] = article.deleted_at
        ? ["حذف شده", "bg-gray-200 text-gray-600"]
        : article.status === "published"
            ? ["منتشر شده", "bg-green-100 text-green-700"]
            : ["پیش‌نویس", "bg-yellow-100 text-yellow-700"];

    return <span className={cn("text-[11px] px-2 py-0.5 rounded-full font-medium", style)}>{label}</span>;
}

export function ArticleRow({ article, loading = false, actions }: ArticleRowProps) {
    const [confirming, setConfirming] = useState(false);
    const isDeleted = !!article.deleted_at;
    const { id } = article;

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4
        border-b border-gray-100 last:border-0">
            <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-800 line-clamp-1">{article.title}</span>
                    <StatusBadge article={article} />
                </div>
                <p className="text-xs text-gray-400">
                    شناسه {id.toLocaleString('fa-IR')} · {article.views_count.toLocaleString('fa-IR')} بازدید ·{" "}
                    {new Date(article.published_at).toLocaleDateString('fa-IR')}
                </p>
                <p className="text-xs text-gray-500 line-clamp-1">/{article.slug}</p>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
                {confirming ? (
                    <>
                        <span className="text-xs text-red-600">حذف دائمی؟ بازگشت‌پذیر نیست</span>
                        <AppButton onClick={() => actions.onHardDelete(id)} loading={loading}>بله</AppButton>
                        <AppButton tone="secondary" onClick={() => setConfirming(false)}>انصراف</AppButton>
                    </>
                ) : (
                    <>
                        {!isDeleted && article.status === "published" && (
                            <Link
                                href={`/articles/${encodeURIComponent(article.slug)}`}
                                target="_blank"
                                className="text-xs text-[rgb(217,47,74)] hover:underline px-1"
                            >
                                مشاهده
                            </Link>
                        )}
                        {isDeleted ? (
                            <AppButton onClick={() => actions.onRestore(id)} disabled={loading}>بازیابی</AppButton>
                        ) : (
                            <>
                                <AppButton onClick={() => actions.onEdit(id)} disabled={loading}>ویرایش</AppButton>
                                <AppButton tone="secondary" onClick={() => actions.onSoftDelete(id)} disabled={loading}>
                                    حذف موقت
                                </AppButton>
                            </>
                        )}
                        <AppButton tone="secondary" onClick={() => setConfirming(true)} disabled={loading}>
                            حذف دائمی
                        </AppButton>
                    </>
                )}
            </div>
        </div>
    );
}