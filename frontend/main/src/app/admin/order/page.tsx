'use client'

import { useEffect, useState } from "react";
import { useOrder } from "@/app/hooks/use-order";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { OrderList } from "@/app/components/admin/order-list";
import { OrderDetail } from "@/app/components/admin/order-detail";
import { OrderTabs } from "@/app/components/admin/order-tabs";
import { OrderDateFilter } from "@/app/components/admin/order-date-filter";
import { OrderBulkBar } from "@/app/components/admin/order-bulk-bar";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { useToast } from "@/app/ui/toast";
import { AdminOrderDetail, AdminOrderList, OrderListQuery, OrderStatus } from "@/app/types/data-type";

const fa = (n: number) => n.toLocaleString('fa-IR');

export default function AdminOrderPage() {
    const { listOrders, getOrder, updateStatus, bulkUpdateStatus, loading } = useOrder();
    const { handleError } = useAuthGuard();
    const toast = useToast();
    const [query, setQuery] = useState<OrderListQuery>({ page: 0, status: "", q: "", from: "", to: "" });
    const [search, setSearch] = useState("");
    const [list, setList] = useState<AdminOrderList | null>(null);
    const [order, setOrder] = useState<AdminOrderDetail | null>(null);
    const [selected, setSelected] = useState<number[]>([]);

    useEffect(() => {
        let active = true;
        listOrders(query)
            .then((res) => { if (active) setList(res); })
            .catch((err) => { if (active) handleError(err); });
        return () => { active = false; };
    }, [listOrders, handleError, query]);

    // Any filter change resets the page and the selection
    const applyFilter = (patch: Partial<OrderListQuery>) => {
        setSelected([]);
        setQuery((p) => ({ ...p, page: 0, ...patch }));
    };
    const goToPage = (step: number) => {
        setSelected([]);
        setQuery((p) => ({ ...p, page: p.page + step }));
    };
    // A new query object also forces a reload
    const reload = () => {
        setSelected([]);
        setQuery((p) => ({ ...p }));
    };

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
        reload();
    };

    const orders = list?.orders ?? [];
    const toggle = (id: number) =>
        setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    const toggleAll = () =>
        setSelected((p) => (p.length === orders.length ? [] : orders.map((o) => o.id)));
    const paidCount = orders.filter((o) => selected.includes(o.id) && o.status === "paid").length;

    const handlePrepare = async () => {
        try {
            const res = await bulkUpdateStatus(selected, "preparing");
            const done = `${fa(res.updated)} سفارش به آماده‌سازی رفت`;
            if (res.skipped > 0) toast.warning(`${done}، ${fa(res.skipped)} سفارش پرداخت‌شده نبود و رد شد`);
            else toast.success(done);
        } catch (err) {
            handleError(err);
        }
        reload();
    };

    return (
        <div dir="rtl" className="max-w-5xl mx-auto px-3 lg:mt-2 space-y-4 pb-28 md:pb-8">
            <h1 className="text-3xl font-bold text-[rgb(217,47,74)]">مدیریت سفارشات</h1>

            {order ? (
                <OrderDetail key={order.id} order={order} loading={loading}
                    onBack={() => setOrder(null)} onStatus={changeStatus} />
            ) : (
                <>
                    <OrderTabs active={query.status} counts={list?.counts ?? null}
                        onChange={(status) => applyFilter({ status })} />

                    <div className="flex flex-wrap items-center gap-2">
                        <AppInput placeholder="شماره سفارش، موبایل یا نام" value={search} onChange={setSearch} />
                        <AppButton size="lg" loading={loading} onClick={() => applyFilter({ q: search })}>
                            جستجو
                        </AppButton>
                    </div>

                    <OrderDateFilter from={query.from} to={query.to}
                        onChange={(from, to) => applyFilter({ from, to })} />

                    <OrderList orders={orders} selected={selected} onSelect={open}
                        onToggle={toggle} onToggleAll={toggleAll} />

                    <div className="flex justify-center gap-3">
                        <AppButton tone="secondary" disabled={query.page === 0 || loading}
                            onClick={() => goToPage(-1)}>
                            قبلی
                        </AppButton>
                        <AppButton tone="secondary" disabled={!list?.has_next || loading}
                            onClick={() => goToPage(1)}>
                            بعدی
                        </AppButton>
                    </div>

                    {selected.length > 0 && (
                        <OrderBulkBar ids={selected} paidCount={paidCount} loading={loading}
                            onPrepare={handlePrepare} onClear={() => setSelected([])} />
                    )}
                </>
            )}
        </div>
    );
}