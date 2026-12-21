"use client"

import { AdminOrderSummary } from "@/app/types/data-type";
import { STATUS_LABELS } from "@/app/lib/order";

interface OrderListProps {
    orders: AdminOrderSummary[];
    selected: number[];
    onSelect: (id: number) => void;
    onToggle: (id: number) => void;
    onToggleAll: () => void;
}

const checkbox = "w-4 h-4 shrink-0 accent-[rgb(217,47,74)] cursor-pointer";

export function OrderList({ orders, selected, onSelect, onToggle, onToggleAll }: OrderListProps) {
    if (orders.length === 0) {
        return <p className="p-6 text-sm text-gray-500 text-center">سفارشی یافت نشد</p>;
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <label className="flex items-center gap-2 p-3 text-xs text-gray-500 border-b border-gray-100 cursor-pointer">
                <input type="checkbox" className={checkbox}
                    checked={selected.length === orders.length} onChange={onToggleAll} />
                انتخاب همه این صفحه
            </label>
            {orders.map((o) => (
                <div key={o.id} className="flex items-center gap-2 pr-3 border-b border-gray-100 last:border-0 hover:bg-gray-50">
                    <input type="checkbox" className={checkbox} aria-label={`انتخاب سفارش ${o.id}`}
                        checked={selected.includes(o.id)} onChange={() => onToggle(o.id)} />
                    <button onClick={() => onSelect(o.id)}
                        className="flex-1 flex flex-wrap justify-between gap-2 p-4 pr-1 text-sm text-right">
                        <span className="font-bold">#{o.id.toLocaleString('fa-IR')} - {o.receiver_name}</span>
                        <span className="text-gray-500">{o.city} | {o.phone}</span>
                        <span>{o.amount.toLocaleString('fa-IR')} تومان</span>
                        <span className="text-gray-500">{new Date(o.created_at).toLocaleDateString('fa-IR')}</span>
                        <span className="text-[rgb(217,47,74)]">{STATUS_LABELS[o.status]}</span>
                    </button>
                </div>
            ))}
        </div>
    );
}