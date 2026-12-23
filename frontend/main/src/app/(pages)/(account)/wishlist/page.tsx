'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/app/hooks/use-wishlist";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { WishlistItem } from "@/app/components/wishlist/wishlist-item";
import { Pagination } from "@/app/ui/pagination";
import { useToast } from "@/app/ui/toast";
import { PreviewProductRes } from "@/app/types/data-type";
import { RecommendationSlider } from "@/app/components/recommendation-slider";

export default function WishlistPage() {
    const toast = useToast();
    const { listWishlist, removeFromWishlist, loading } = useWishlist();
    const { handleError } = useAuthGuard();
    const [query, setQuery] = useState({ page: 0 });
    const [data, setData] = useState<PreviewProductRes | null>(null);

    // A new query object also forces a reload
    useEffect(() => {
        let active = true;
        listWishlist(query.page)
            .then((res) => {
                if (!active) return;
                // Removing the last item of a page goes back one page
                if ((res.products ?? []).length === 0 && query.page > 0) setQuery({ page: query.page - 1 });
                else setData(res);
            })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [listWishlist, handleError, query]);

    const handleRemove = async (id: number) => {
        try {
            await removeFromWishlist(id);
            toast.info("از علاقه‌مندی‌ها حذف شد");
            setQuery((prev) => ({ ...prev }));
        } catch (err) {
            handleError(err);
        }
    };

    const products = data?.products ?? [];

    return (
        <div dir="rtl" className="max-w-8xl mx-[0.1vw] lg:mx-[9.1vw] xl:mx-[13.1vw] 2xl:mx-[12.3vw] lg:mt-2 pb-28 md:pb-8 space-y-6">
            <h1 className="text-3xl font-bold text-[rgb(217,47,74)] mr-2">علاقه‌مندی‌ها</h1>

            {!data ? (
                <div className="min-h-[40vh] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
                </div>
            ) : products.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                    <p className="text-gray-500">هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید</p>
                    <Link href="/" className="inline-block text-[rgb(217,47,74)] hover:text-[rgb(250,91,117)] transition-colors">
                        شروع خرید
                    </Link>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                        {products.map((product) => (
                            <WishlistItem key={product.id} product={product} disabled={loading} onRemove={handleRemove} />
                        ))}
                    </div>
                    <Pagination page={query.page} hasNext={data.has_next} loading={loading}
                        onChange={(page) => setQuery({ page })} />
                </>
            )}
            {data && <RecommendationSlider productIds={products.map((p) => p.id)} title="شاید بپسندید" />}
        </div>
    );
}