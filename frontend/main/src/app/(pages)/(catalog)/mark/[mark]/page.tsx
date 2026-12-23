'use client'

import { useCallback, useState } from "react";
import { useParams } from "next/navigation";
import { safeDecode } from "@/app/lib/article-seo";
import SingleChipFilter from "@/app/ui/single-chip-filter";
import { useFinder } from "@/app/hooks/use-finder";
import { ProductGrid } from "@/app/components/catalog/product-grid";

const SORTS: Record<string, string> = { "ارزان‌ترین": "cheap", "گران‌ترین": "expensive" };

export default function MarkPage() {
    const mark = safeDecode(useParams<{ mark: string }>().mark);
    const [sort, setSort] = useState("");
    const { getByMark } = useFinder();
    const load = useCallback((page: number) => getByMark(mark, sort, page), [getByMark, mark, sort]);

    return (
        <div dir="rtl" className="max-w-7xl mx-auto px-2 pt-4 pb-28 md:pb-8 space-y-4">
            <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">ساعت‌های {mark}</h1>
            <SingleChipFilter
                title="مرتب‌سازی (پیش‌فرض: پرفروش‌ترین)"
                options={Object.keys(SORTS)}
                onSelect={(label) => setSort(label ? SORTS[label] : "")}
            />
            {/* key resets the list when mark or sort changes */}
            <ProductGrid key={`${mark}-${sort}`} load={load} />
        </div>
    );
}