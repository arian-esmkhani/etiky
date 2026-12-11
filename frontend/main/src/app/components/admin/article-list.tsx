"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppSelect, SelectOption } from "@/app/ui/select-lable";
import { ArticleListRes, ArticleListState } from "@/app/types/data-type";
import { ArticleRow, ArticleRowActions } from "./article-row";

const STATE_OPTIONS: SelectOption[] = [
    { value: "", label: "همه مقالات فعال" },
    { value: "published", label: "منتشر شده" },
    { value: "draft", label: "پیش‌نویس" },
    { value: "deleted", label: "حذف شده (سطل)" },
];

interface ArticleListProps {
    data: ArticleListRes | null;
    error: string | null;
    loading?: boolean;
    page: number;
    state: ArticleListState;
    onSearch: (q: string) => void;
    onStateChange: (state: ArticleListState) => void;
    onPageChange: (page: number) => void;
    onCreate: () => void;
    actions: ArticleRowActions;
}

export function ArticleList({
    data, error, loading = false, page, state,
    onSearch, onStateChange, onPageChange, onCreate, actions,
}: ArticleListProps) {
    const [search, setSearch] = useState("");
    const articles = data?.articles ?? [];

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl
            border border-gray-100 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                    <AppInput placeholder="جستجو در عنوان یا اسلاگ" value={search} onChange={setSearch} />
                    <AppButton size="lg" onClick={() => onSearch(search.trim())} loading={loading}>
                        جستجو
                    </AppButton>
                    <AppSelect
                        className="w-44"
                        value={state}
                        options={STATE_OPTIONS}
                        onChange={(v) => onStateChange(v as ArticleListState)}
                    />
                </div>
                <AppButton size="lg" onClick={onCreate} disabled={loading}>+ مقاله جدید</AppButton>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
                {error ? (
                    <p className="p-6 text-sm text-red-600 text-center">{error}</p>
                ) : articles.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500 text-center">
                        {loading ? "در حال بارگذاری..." : "مقاله‌ای یافت نشد"}
                    </p>
                ) : (
                    articles.map((article) => (
                        <ArticleRow key={article.id} article={article} loading={loading} actions={actions} />
                    ))
                )}
            </div>

            {(page > 0 || data?.has_next) && (
                <div className="flex items-center justify-center gap-3">
                    <AppButton tone="secondary" onClick={() => onPageChange(page - 1)} disabled={page === 0 || loading}>
                        قبلی
                    </AppButton>
                    <span className="text-sm text-gray-600">صفحه {(page + 1).toLocaleString('fa-IR')}</span>
                    <AppButton tone="secondary" onClick={() => onPageChange(page + 1)} disabled={!data?.has_next || loading}>
                        بعدی
                    </AppButton>
                </div>
            )}
        </div>
    );
}