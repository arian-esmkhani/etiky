"use client"

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PreviewProductDto, PreviewProductRes } from "@/app/types/data-type";
import { Card } from "@/app/ui/card";
import { useToast } from "@/app/ui/toast";

// load must be memoized (useCallback)
interface ProductGridProps {
    load: (page: number) => Promise<PreviewProductRes | null>;
}

export function ProductGrid({ load }: ProductGridProps) {
    const router = useRouter();
    const toast = useToast();
    const [products, setProducts] = useState<PreviewProductDto[]>([]);
    const [page, setPage] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [loading, setLoading] = useState(true);
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let active = true;
        load(page)
            .then((res) => {
                if (!active) return;
                const next = res?.products ?? [];
                setProducts((prev) => (page === 0 ? next : [...prev, ...next]));
                setHasNext(res?.has_next ?? false);
                setLoading(false);
            })
            .catch((err: Error) => {
                if (!active) return;
                toast.error(err.message);
                setHasNext(false);
                setLoading(false);
            });
        return () => { active = false; };
    }, [load, page, toast]);

    // Infinite scroll
    useEffect(() => {
        if (!hasNext || loading || !endRef.current) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setLoading(true);
            setPage((p) => p + 1);
        }, { rootMargin: "300px" });
        observer.observe(endRef.current);
        return () => observer.disconnect();
    }, [hasNext, loading]);

    return (
        <>
            {!loading && products.length === 0 && (
                <p className="text-center text-gray-500 py-12">محصولی یافت نشد</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                {products.map((product) => (
                    <Card
                        key={product.id}
                        imgSrc={"/api" + product.img_url}
                        imgAlt={product.name}
                        title={product.name}
                        variant="magical"
                        size="found"
                        price={product.final_price}
                        oldPrice={product.price}
                        discountPercent={product.discount}
                        onClick={() => router.push(`/product/${product.id}`)}
                    />
                ))}
            </div>
            {loading && (
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
                </div>
            )}
            <div ref={endRef} />
        </>
    );
}