"use client"

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { InfiniteSlider } from "@/app/ui/carousel";
import { MoreNav } from "@/app/ui/more-nav";
import { useWishlist } from "@/app/hooks/use-wishlist";
import { PreviewProductDto } from "@/app/types/data-type";

// Used at the bottom of auth-only pages. Silent on errors, hidden when empty.
export function WishlistSection() {
    const router = useRouter();
    const { listWishlist } = useWishlist();
    const [products, setProducts] = useState<PreviewProductDto[]>([]);

    useEffect(() => {
        let active = true;
        listWishlist(0)
            .then((res) => { if (active) setProducts(res.products ?? []); })
            .catch(() => {});
        return () => { active = false; };
    }, [listWishlist]);

    const items = useMemo(() => products.map((item) => ({
        imgSrc: `/api${item.img_url}`,
        imgAlt: item.name,
        title: item.name,
        variant: "magical" as const,
        price: item.final_price,
        oldPrice: item.price,
        lazyLoad: true,
        discountPercent: item.discount,
        size: "md" as const,
        onClick: () => router.push(`/product/${item.id.toString()}`),
    })), [products, router]);

    if (items.length === 0) return null;

    return (
        <section dir="rtl" className="mt-6 p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-bold text-[rgb(217,47,74)]">علاقه‌مندی‌ها</h2>
                <MoreNav
                    className="text-[rgb(217,47,74)] hover:text-[rgb(250,91,117)]"
                    onClick={() => router.push("/wishlist")}
                />
            </div>
            <div className="mt-4 relative hidden sm:block">
                <InfiniteSlider items={items} align="end" />
            </div>
            <div className="mt-4 relative sm:hidden">
                <InfiniteSlider items={items} align="end" showNavigation={false} />
            </div>
        </section>
    );
}