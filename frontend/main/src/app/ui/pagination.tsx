"use client"

import { AppButton } from "./button";

interface PaginationProps {
    page: number;
    hasNext: boolean;
    loading?: boolean;
    onChange: (page: number) => void;
}

export function Pagination({ page, hasNext, loading = false, onChange }: PaginationProps) {
    if (page === 0 && !hasNext) return null;

    return (
        <div className="flex items-center justify-center gap-3">
            <AppButton tone="secondary" onClick={() => onChange(page - 1)} disabled={page === 0 || loading}>
                قبلی
            </AppButton>
            <span className="text-sm text-gray-600">صفحه {(page + 1).toLocaleString('fa-IR')}</span>
            <AppButton tone="secondary" onClick={() => onChange(page + 1)} disabled={!hasNext || loading}>
                بعدی
            </AppButton>
        </div>
    );
}