'use client'

import { useCallback } from "react";
import { notFound, useParams } from "next/navigation";
import { ProductGrid } from "@/app/components/catalog/product-grid";
import { useFinder } from "@/app/hooks/use-finder";
import { CATEGORIES } from "@/app/lib/categories";

export default function CategoryPage() {
    const { slug } = useParams<{ slug: string }>();
    const { getCheapestProductsByFilter } = useFinder();
    const category = CATEGORIES.find((c) => c.slug === slug);
    const tag = category?.title ?? "";

    const load = useCallback(
        (page: number) => getCheapestProductsByFilter({ mark: "", feature: "", tag }, page),
        [getCheapestProductsByFilter, tag]
    );

    if (!category) notFound();

    return (
        <div dir="rtl" className="max-w-7xl mx-auto px-2 pt-4 pb-28 md:pb-8 space-y-4">
            <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">{category.title}</h1>
            <ProductGrid key={slug} load={load} />
        </div>
    );
}