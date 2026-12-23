'use client'

import { useProduct } from "@/app/hooks/use-product";
import { PriceChangeForm } from "@/app/components/admin/price-change-form";
import { useToast } from "@/app/ui/toast";
import { PriceChangeReq } from "@/app/types/data-type";

export default function AdminPricesPage() {
    const { changePrices, loading } = useProduct();
    const toast = useToast();

    const handleSubmit = async (req: PriceChangeReq): Promise<boolean> => {
        try {
            const res = await changePrices(req);
            toast.success(`قیمت ${(res?.updated ?? 0).toLocaleString('fa-IR')} محصول تغییر کرد`);
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "خطای نامشخص");
            return false;
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-3 lg:mt-2 space-y-6 pb-28 md:pb-8" dir="rtl">
            <div>
                <h1 className="text-3xl font-bold text-[rgb(217,47,74)] mb-2 text-right">
                    تغییر گروهی قیمت
                </h1>
                <p className="text-gray-600 text-right">
                    افزایش یا کاهش قیمت محصولات با درصد یا مقدار ثابت
                </p>
            </div>
            <PriceChangeForm loading={loading} onSubmit={handleSubmit} />
        </div>
    );
}