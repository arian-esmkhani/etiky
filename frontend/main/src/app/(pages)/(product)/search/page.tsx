"use client";

import { useFinder } from "@/app/hooks/use-finder";
import { PreviewProductDto } from "@/app/types/data-type";
import { Card } from "@/app/ui/card";
import { PriceRange, SearchFilters } from "@/app/components/search/search-filters";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useRef } from "react";
import { useToast } from "@/app/ui/toast";
import { Info } from "lucide-react";

export default function SearchPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get("q") || "";

    const { searchProducts } = useFinder();
    const toast = useToast();
    const [products, setProducts] = useState<PreviewProductDto[]>([]);
    const [page, setPage] = useState(0);
    const [hasNext, setHasNext] = useState(true);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [priceRange, setPriceRange] = useState<PriceRange>(null);

    const isLoadingRef = useRef(false);

    const fetchProducts = useCallback(async (
        pageNum: number,
        category: string | null,
        price: PriceRange
    ) => {
        if (isLoadingRef.current) return null;
        isLoadingRef.current = true;

        try {
            return await searchProducts(
                category || undefined,
                initialQuery || undefined,
                price?.min,
                price?.max,
                pageNum
            );
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "مشکل در دریافت اطلاعات");
            setHasNext(false);
            return null;
        } finally {
            isLoadingRef.current = false;
        }
    }, [searchProducts, toast, initialQuery]);

    useEffect(() => {
        const loadInitial = async () => {
            setIsInitialLoading(true);
            setProducts([]);
            setPage(0);
            setHasNext(true);

            const data = await fetchProducts(0, selectedCategory, priceRange);
            if (data) {
                setProducts(data.products);
                setHasNext(data.has_next && data.products.length > 0);
            }
            setIsInitialLoading(false);
        };

        loadInitial();
    }, [fetchProducts, selectedCategory, priceRange]);

    const loadMore = useCallback(async () => {
        if (isLoadingRef.current || !hasNext || isLoadingMore) return;

        const nextPage = page + 1;
        setIsLoadingMore(true);

        const data = await fetchProducts(nextPage, selectedCategory, priceRange);
        if (data && data.products.length > 0) {
            const existingIds = new Set(products.map(p => p.id));
            const newProducts = data.products.filter(p => !existingIds.has(p.id));

            if (newProducts.length > 0) {
                setProducts((prev) => [...prev, ...newProducts]);
                setHasNext(data.has_next);
                setPage(nextPage);
            }
        }

        setIsLoadingMore(false);
    }, [page, hasNext, products, fetchProducts, selectedCategory, priceRange, isLoadingMore]);

    useEffect(() => {
        if (!hasNext || isLoadingRef.current || isLoadingMore) return;

        let timeoutId: NodeJS.Timeout;

        const handleScroll = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
                if (scrollTop + clientHeight >= scrollHeight - 300) {
                    loadMore();
                }
            }, 20);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
            clearTimeout(timeoutId);
        };
    }, [loadMore, hasNext, isLoadingMore]);

    const hasFilters = selectedCategory !== null || priceRange !== null;

    return (
        <div className="max-w-8xl mx-[0.1vw] xl:mx-[4.6vw] lg:mt-2">
            <div className="lg:flex gap-6">
                <SearchFilters
                    onTagSelect={setSelectedCategory}
                    onPriceChange={setPriceRange}
                />

                <div className="lg:flex-1">
                    <div className="mb-8 hidden lg:block">
                        <h1 className="text-3xl font-bold text-[rgb(217,47,74)] mb-2 text-right">
                            نتایج جستجو برای {initialQuery}
                        </h1>
                    </div>

                    {isInitialLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3
                        lg:grid-cols-4 2xl:grid-cols-5" dir="rtl">
                            {[...Array(10)].map((_, i) => (
                                <div key={i} className="min-h-[395px] p-5 text-center border border-neutral-200 bg-white rounded-lg">
                                    <div className="w-49 aspect-square rounded-lg bg-neutral-200 animate-pulse mx-auto" />
                                    <div className="h-3 bg-neutral-200 rounded w-28 mt-4 mx-auto animate-pulse" />
                                    <div className="flex items-center justify-center gap-2 mt-4">
                                        <div className="h-4 bg-neutral-200 rounded w-12 animate-pulse" />
                                        <div className="h-4 bg-neutral-200 rounded w-16 animate-pulse" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="flex flex-col items-center text-center gap-2 py-12">
                            <Info className="w-8 h-8 text-gray-400" />
                            <p className="text-gray-600 text-lg">نتیجه‌ای برای این جستجو وجود ندارد</p>
                            <p className="text-gray-400 text-sm">
                                {hasFilters
                                    ? "فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید"
                                    : "سعی کنید عبارت دیگری جستجو کنید"}
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3
                            lg:grid-cols-4 2xl:grid-cols-5" dir="rtl">
                                {products.map((product) => (
                                    <Card
                                        key={product.id}
                                        imgSrc={"/api" + product.img_url}
                                        imgAlt={product.name}
                                        title={product.name}
                                        variant="magical"
                                        price={product.final_price}
                                        oldPrice={product.price}
                                        discountPercent={product.discount}
                                        size="found"
                                        onClick={() => router.push(`/product/${product.id.toString()}`)}
                                    />
                                ))}
                            </div>
                            {isLoadingMore && (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent"></div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}