"use client"

import Image from "next/image";
import { AdminProductList } from "@/app/types/data-type";
import { Pagination } from "@/app/ui/pagination";
import { TomanIcon } from "@/app/ui/toman";
import { cn } from "@/app/lib/utils";

interface ProductListProps {
    data: AdminProductList | null;
    error: string | null;
    loading?: boolean;
    page: number;
    onSelect: (id: number) => void;
    onPageChange: (page: number) => void;
}

export function ProductList({ data, error, loading = false, page, onSelect, onPageChange }: ProductListProps) {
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
                        <button
                            key={p.id}
                            onClick={() => onSelect(p.id)}
                            className={cn(
                                "w-full flex items-center gap-3 p-3 text-right border-b border-gray-100",
                                "last:border-0 hover:bg-gray-50 transition-colors",
                                p.is_deleted && "bg-gray-100"
                            )}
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
                                    شناسه {p.id.toLocaleString('fa-IR')} · {p.mark}
                                </span>
                            </span>
                            <span className="flex flex-col items-end gap-1 shrink-0">
                                <span className="flex items-center gap-1 text-sm font-bold">
                                    {p.final_price.toLocaleString('fa-IR')}
                                    <TomanIcon className="w-3 h-3" />
                                </span>
                                <span className={p.count > 0 ? "text-xs text-gray-500" : "text-xs text-red-600"}>
                                    {p.count > 0 ? `موجودی ${p.count.toLocaleString('fa-IR')}` : "ناموجود"}
                                </span>
                            </span>
                        </button>
                    ))
                )}
            </div>

            <Pagination page={page} hasNext={!!data?.has_next} loading={loading} onChange={onPageChange} />
        </div>
    );
}