"use client"

import { useEffect, useState } from "react";
import { useDashboard } from "@/app/hooks/use-dashboard";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { TomanIcon } from "@/app/ui/toman";
import { DashboardRes } from "@/app/types/data-type";
import { DashboardStat } from "./dashboard-stat";
import { DashboardProductList } from "./dashboard-product-list";

const fa = (n: number) => n.toLocaleString('fa-IR');

const Money = ({ value }: { value: number }) => (
    <>
        {fa(value)}
        <TomanIcon className="w-4 h-4" />
    </>
);

export function DashboardOverview() {
    const { getDashboard } = useDashboard();
    const { handleError } = useAuthGuard();
    const [data, setData] = useState<DashboardRes | null>(null);

    useEffect(() => {
        let active = true;
        getDashboard()
            .then((res) => { if (active) setData(res); })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [getDashboard, handleError]);

    if (!data) {
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="h-24 rounded-2xl bg-white animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <DashboardStat label="در انتظار آماده‌سازی" href="/admin/order" highlight={data.awaiting_orders > 0}>
                    {fa(data.awaiting_orders)}
                </DashboardStat>
                <DashboardStat label="در حال آماده‌سازی" href="/admin/order">
                    {fa(data.preparing_orders)}
                </DashboardStat>
                <DashboardStat label="فروش امروز" hint={`${fa(data.today_orders)} سفارش`}>
                    <Money value={data.today_amount} />
                </DashboardStat>
                <DashboardStat label="فروش ۷ روز اخیر" hint={`${fa(data.week_orders)} سفارش`}>
                    <Money value={data.week_amount} />
                </DashboardStat>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <DashboardProductList
                    title="کم‌موجود و ناموجود"
                    emptyText="همه محصولات موجودی کافی دارند"
                    rows={(data.low_stock ?? []).map((p) => ({
                        id: p.id,
                        name: p.name,
                        value: p.count === 0
                            ? <span className="text-red-600">ناموجود</span>
                            : <span className="text-orange-500">{fa(p.count)} عدد</span>,
                    }))}
                />
                <DashboardProductList
                    title="پرفروش‌ترین‌ها"
                    emptyText="هنوز فروشی ثبت نشده است"
                    rows={(data.top_products ?? []).map((p) => ({
                        id: p.id,
                        name: p.name,
                        value: `${fa(p.sales_count)} فروش`,
                    }))}
                />
            </div>
        </div>
    );
}