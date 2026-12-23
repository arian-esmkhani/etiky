'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useOrder } from "@/app/hooks/use-order";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { OrderCard } from "@/app/components/orders/order-card";
import { Pagination } from "@/app/ui/pagination";
import { UserOrderList } from "@/app/types/data-type";
import { WishlistSection } from "../components/wishlist/wishlist-section";

export default function OrdersPage() {
    const { listMyOrders, loading } = useOrder();
    const { handleError } = useAuthGuard();
    const [page, setPage] = useState(0);
    const [data, setData] = useState<UserOrderList | null>(null);

    useEffect(() => {
        let active = true;
        listMyOrders(page)
            .then((res) => { if (active) setData(res); })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [listMyOrders, handleError, page]);

    const orders = data?.orders ?? [];

    return (
        <div dir="rtl" className="max-w-2xl mx-auto px-3 pt-4 pb-28 md:pb-8 space-y-4">
            <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">سفارشات من</h1>

            {!data ? (
                <div className="min-h-[40vh] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
                </div>
            ) : orders.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                    <p className="text-gray-500">هنوز سفارشی ثبت نکرده‌اید</p>
                    <Link href="/" className="inline-block text-[rgb(217,47,74)] hover:text-[rgb(250,91,117)] transition-colors">
                        شروع خرید
                    </Link>
                </div>
            ) : (
                <>
                    <div className="space-y-3">
                        {orders.map((order) => <OrderCard key={order.id} order={order} />)}
                    </div>
                    <Pagination page={page} hasNext={data.has_next} loading={loading} onChange={setPage} />
                </>
            )}
            <WishlistSection />
        </div>
    );
}