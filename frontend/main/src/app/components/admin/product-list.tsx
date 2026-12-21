"use client"

import Image from "next/image";
import { AdminProductList, QuickEditReq } from "@/app/types/data-type";
import { Pagination } from "@/app/ui/pagination";
import { TomanIcon } from "@/app/ui/toman";
import { cn } from "@/app/lib/utils";
import { QUICK_MAX_COUNT, QUICK_MAX_PRICE } from "@/app/lib/product-quick-edit";
import { ProductQuickField } from "./product-quick-field";

interface ProductListProps {
    data: AdminProductList | null;
    error: string | null;
    loading?: boolean;
    page: number;
    onSelect: (id: number) => void;
    onPageChange: (page: number) => void;
    onQuickEdit: (id: number, patch: QuickEditReq) => Promise<boolean>;
}

const fa = (n: number) => n.toLocaleString('fa-IR');

export function ProductList({ data, error, loading = false, page, onSelect, onPageChange, onQuickEdit }: ProductListProps) {
    const products = data?.products ?? [];

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {error ? (
                    <p className="p-6 text-sm text-red-600 text-center">{error}</p>
                ) : products.length === 0 ? (
                    <p className="p-6 text-sm text-gray-500 text-center">
                        {loading ? "در حال بارگذاری..." : "محصولی یافت نشد"}
                    </p>
                ) : (
                    products.map((p) => (
                        <div
                            key={p.id}
                            className={cn(
                                "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 p-3 border-b border-gray-100",
                                "last:border-0 hover:bg-gray-50 transition-colors",
                                p.is_deleted && "bg-gray-100"
                            )}
                        >
                            <button
                                type="button"
                                onClick={() => onSelect(p.id)}
                                className="flex flex-1 min-w-0 items-center gap-3 text-right"
                            >
                                <Image
                                    src={`/api${p.image_url}`}
                                    alt={p.name}
                                    width={56}
                                    height={56}
                                    className={cn("w-14 h-14 rounded-lg object-cover shrink-0", p.is_deleted && "grayscale")}
                                />
                                <span className="flex-1 min-w-0">
                                    <span className="block text-sm font-medium text-gray-800 line-clamp-1">
                                        {p.is_deleted && (
                                            <span className="text-[11px] px-2 py-0.5 ml-2 rounded-full bg-gray-200 text-gray-600">
                                                حذف شده
                                            </span>
                                        )}
                                        {p.name}
                                    </span>
                                    <span className="block text-xs text-gray-400">
                                        شناسه {fa(p.id)} · {p.mark}
                                    </span>
                                </span>
                            </button>

                            <div className="flex items-start justify-around sm:justify-end gap-3 shrink-0">
                                <div className="flex flex-col items-center gap-0.5">
                                    <ProductQuickField
                                        label="قیمت اصلی"
                                        value={p.price}
                                        min={1}
                                        max={QUICK_MAX_PRICE}
                                        disabled={p.is_deleted}
                                        onSave={(price) => onQuickEdit(p.id, { price })}
                                    >
                                        <span className="flex items-center gap-0.5">
                                            {fa(p.price)}
                                            <TomanIcon className="w-3 h-3" />
                                        </span>
                                    </ProductQuickField>
                                    {p.discount > 0 && (
                                        <span className="text-[11px] text-gray-400">
                                            نهایی: {fa(p.final_price)}
                                        </span>
                                    )}
                                </div>
                                <ProductQuickField
                                    label="موجودی"
                                    value={p.count}
                                    min={0}
                                    max={QUICK_MAX_COUNT}
                                    disabled={p.is_deleted}
                                    onSave={(count) => onQuickEdit(p.id, { count })}
                                >
                                    {p.count > 0
                                        ? fa(p.count)
                                        : <span className="text-red-600">ناموجود</span>}
                                </ProductQuickField>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <Pagination page={page} hasNext={!!data?.has_next} loading={loading} onChange={onPageChange} />
        </div>
    );
}