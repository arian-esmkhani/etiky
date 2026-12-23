'use client'

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Printer } from "lucide-react";
import { useOrder } from "@/app/hooks/use-order";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { OrderSlip } from "@/app/components/admin/order-slip";
import { AppButton } from "@/app/ui/button";
import { AdminOrderDetail } from "@/app/types/data-type";

function PrintContent() {
    const raw = useSearchParams().get("ids") ?? "";
    const { getOrderDetails } = useOrder();
    const { handleError } = useAuthGuard();
    const [orders, setOrders] = useState<AdminOrderDetail[] | null>(null);
    const noIds = raw.trim() === "";

    useEffect(() => {
        if (noIds) return;
        const ids = raw.split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
        let active = true;
        getOrderDetails(ids)
            .then((res) => { if (active) setOrders(res ?? []); })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [raw, noIds, getOrderDetails, handleError]);

    if (noIds) return <p className="p-6 text-center text-gray-500">سفارشی انتخاب نشده است</p>;
    if (!orders) {
        return (
            <div className="min-h-[40vh] flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-3 space-y-4 pb-28 md:pb-8 print:p-0 print:max-w-none">
            <div className="flex items-center justify-between print:hidden">
                <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">
                    برگه ارسال ({orders.length.toLocaleString('fa-IR')} سفارش)
                </h1>
                <AppButton size="lg" className="gap-2" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" />
                    چاپ
                </AppButton>
            </div>
            {orders.map((order) => <OrderSlip key={order.id} order={order} />)}
        </div>
    );
}

export default function AdminOrderPrintPage() {
    return (
        <Suspense fallback={null}>
            <PrintContent />
        </Suspense>
    );
}