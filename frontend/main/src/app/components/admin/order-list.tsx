"use client"

import { AdminOrderSummary } from "@/app/types/data-type";
import { STATUS_LABELS } from "@/app/lib/order";

export function OrderList({ orders, onSelect }: {
    orders: AdminOrderSummary[];
    onSelect: (id: number) => void;
}) {
    if (orders.length === 0) {
        return <p className="p-6 text-sm text-gray-500 text-center">سفارشی یافت نشد</p>;
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            {orders.map((o) => (
                <button key={o.id} onClick={() => onSelect(o.id)}
                    className="w-full flex flex-wrap justify-between gap-2 p-4 text-sm text-right
                    border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <span className="font-bold">#{o.id.toLocaleString('fa-IR')} - {o.receiver_name}</span>
                    <span className="text-gray-500">{o.city} | {o.phone}</span>
                    <span>{o.amount.toLocaleString('fa-IR')} تومان</span>
                    <span className="text-gray-500">{new Date(o.created_at).toLocaleDateString('fa-IR')}</span>
                    <span className="text-[rgb(217,47,74)]">{STATUS_LABELS[o.status]}</span>
                </button>
            ))}
        </div>
    );
}