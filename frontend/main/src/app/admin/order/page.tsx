'use client'

import { useEffect, useState } from "react";
import { useOrder } from "@/app/hooks/use-order";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { OrderList } from "@/app/components/admin/order-list";
import { OrderDetail } from "@/app/components/admin/order-detail";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppSelect } from "@/app/ui/select-lable";
import { useToast } from "@/app/ui/toast";
import { STATUS_LABELS } from "@/app/lib/order";
import { AdminOrderDetail, AdminOrderList, OrderStatus } from "@/app/types/data-type";

const STATUS_OPTIONS = [
    { value: "", label: "همه سفارشات" },
    ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

export default function AdminOrderPage() {
    const { listOrders, getOrder, updateStatus, loading } = useOrder();
    const { handleError } = useAuthGuard();
    const toast = useToast();
    const [query, setQuery] = useState({ page: 0, status: "", q: "" });
    const [search, setSearch] = useState("");
    const [list, setList] = useState<AdminOrderList | null>(null);
    const [order, setOrder] = useState<AdminOrderDetail | null>(null);

    useEffect(() => {
        let active = true;
        listOrders(query.page, query.status, query.q)
            .then((res) => { if (active) setList(res); })
            .catch((err) => { if (active) handleError(err); });
        return () => { active = false; };
    }, [listOrders, handleError, query]);

    const open = async (id: number) => {
        try {
            setOrder(await getOrder(id));
        } catch (err) {
            handleError(err);
        }
    };

    const changeStatus = async (status: OrderStatus, code: string) => {
        if (!order) return;
        try {
            await updateStatus(order.id, status, code);
            toast.success("وضعیت سفارش تغییر کرد");
        } catch (err) {
            handleError(err);
        }
        await open(order.id);
        setQuery((p) => ({ ...p })); // reload list
    };

    return (
        <div dir="rtl" className="max-w-5xl mx-auto px-3 lg:mt-2 space-y-4 pb-28 md:pb-8">
            <h1 className="text-3xl font-bold text-[rgb(217,47,74)]">مدیریت سفارشات</h1>

            {order ? (
                <OrderDetail key={order.id} order={order} loading={loading}
                    onBack={() => setOrder(null)} onStatus={changeStatus} />
            ) : (
                <>
                    <div className="flex flex-wrap items-center gap-2">
                        <AppInput placeholder="شماره سفارش، موبایل یا نام" value={search} onChange={setSearch} />
                        <AppButton size="lg" loading={loading}
                            onClick={() => setQuery((p) => ({ ...p, page: 0, q: search }))}>
                            جستجو
                        </AppButton>
                        <AppSelect className="w-48" value={query.status} options={STATUS_OPTIONS}
                            onChange={(status) => setQuery((p) => ({ ...p, page: 0, status }))} />
                    </div>

                    <OrderList orders={list?.orders ?? []} onSelect={open} />

                    <div className="flex justify-center gap-3">
                        <AppButton tone="secondary" disabled={query.page === 0 || loading}
                            onClick={() => setQuery((p) => ({ ...p, page: p.page - 1 }))}>
                            قبلی
                        </AppButton>
                        <AppButton tone="secondary" disabled={!list?.has_next || loading}
                            onClick={() => setQuery((p) => ({ ...p, page: p.page + 1 }))}>
                            بعدی
                        </AppButton>
                    </div>
                </>
            )}
        </div>
    );
}