"use client"

import { useRouter } from "next/navigation";
import { InfiniteSlider } from "../ui/carousel";
import { useRecommendations } from "../hooks/use-recommendations";

interface RecommendationSliderProps {
    productIds: number[]; // excluded from the results
    tags?: string[];      // pass when already known, to skip extra requests
    title: string;
}

export function RecommendationSlider({ productIds, tags, title }: RecommendationSliderProps) {
    const router = useRouter();
    const result = useRecommendations(productIds, tags);
    if (!result || result.products.length === 0) return null;

    const items = result.products.map((item) => ({
        imgSrc: `/api${item.img_url}`,
        imgAlt: item.name,
        title: item.name,
        variant: "magical" as const,
        price: item.final_price,
        oldPrice: item.price,
        discountPercent: item.discount,
        size: "md" as const,
        onClick: () => router.push(`/product/${item.id}`),
    }));

    return (
        <section dir="rtl" className="max-w-6xl mx-auto mt-6 p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-lg sm:text-xl font-bold text-[rgb(217,47,74)]">
                {result.isFallback ? "پیشنهاد ما" : title}
            </h2>
            <div className="mt-4 hidden sm:block">
                <InfiniteSlider items={items} align="end" />
            </div>
            <div className="mt-4 sm:hidden">
                <InfiniteSlider items={items} align="end" showNavigation={false} />
            </div>
        </section>
    );
}