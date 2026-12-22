"use client"

import { useState } from "react";
import Image from "next/image";
import { AdminProductDetail } from "@/app/types/data-type";
import { AppButton } from "@/app/ui/button";
import { TomanIcon } from "@/app/ui/toman";

interface ProductDetailsProps {
    product: AdminProductDetail;
    loading?: boolean;
    onEdit: () => void;
    onToggleDeleted: () => void;
    onDelete: () => void;
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-4 py-2 border-b border-gray-100 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="text-gray-800 flex items-center gap-0.5">{children}</span>
        </div>
    );
}

export function ProductDetails({
    product, loading = false, onEdit, onToggleDeleted, onDelete,
}: ProductDetailsProps) {
    const [confirming, setConfirming] = useState(false);

    return (
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-6">
            <Image
            src={`/api${product.image_url}`}
            alt={product.name}
            width={196}
            height={196}
            className="rounded-lg object-cover shrink-0 self-center"
            />
            <div className="flex-1">
            <h2 className="text-lg font-bold text-gray-800 mb-2">{product.name}</h2>
            <InfoRow label="وضعیت">{product.is_deleted ? "حذف موقت شده" : "فعال"}</InfoRow>
            <InfoRow label="شناسه">{product.id.toLocaleString('fa-IR')}</InfoRow>
            <InfoRow label="برند">{product.mark}</InfoRow>
            <InfoRow label="قیمت">
                {product.price.toLocaleString('fa-IR')}
                <TomanIcon className="w-3 h-3 text-gray-500" />
            </InfoRow>
            <InfoRow label="تخفیف">{product.discount.toLocaleString('fa-IR')}٪</InfoRow>
            <InfoRow label="قیمت نهایی">
                {product.final_price.toLocaleString('fa-IR')}
                <TomanIcon className="w-3 h-3 text-gray-500" />
            </InfoRow>
            <InfoRow label="موجودی">{product.count.toLocaleString('fa-IR')}</InfoRow>
            {product.waiting_count > 0 && (
                <InfoRow label="منتظر موجود شدن">
                    <span className="font-bold text-[rgb(217,47,74)]">
                        {product.waiting_count.toLocaleString('fa-IR')} نفر
                    </span>
                </InfoRow>
            )}
            <InfoRow label="تعداد فروش">{product.sales_count.toLocaleString('fa-IR')}</InfoRow>
            <InfoRow label="ویژگی‌ها">{(product.features ?? []).join("، ") || "—"}</InfoRow>
            <InfoRow label="تگ‌ها">{(product.tags ?? []).join("، ") || "—"}</InfoRow>
            <p className="text-sm text-gray-600 mt-3 leading-6">{product.description}</p>
            </div>
        </div>

        <div className="flex items-center gap-2 mt-6">
            {!product.is_deleted && (
                <AppButton size="lg" onClick={onEdit} disabled={loading}>ویرایش</AppButton>
            )}
            <AppButton size="lg" tone="secondary" onClick={onToggleDeleted} disabled={loading}>
                {product.is_deleted ? "بازگردانی" : "حذف موقت"}
            </AppButton>
            {!confirming ? (
            <AppButton size="lg" tone="secondary" onClick={() => setConfirming(true)} disabled={loading}>
                حذف دائمی
            </AppButton>
            ) : (
            <>
                <span className="text-sm text-red-600">مطمئنید؟ این عمل بازگشت‌پذیر نیست</span>
                <AppButton size="lg" onClick={onDelete} loading={loading}>بله، حذف شود</AppButton>
                <AppButton size="lg" tone="secondary" onClick={() => setConfirming(false)}>انصراف</AppButton>
            </>
            )}
        </div>
        </div>
    );
}