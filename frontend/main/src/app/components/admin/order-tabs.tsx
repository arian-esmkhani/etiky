"use client"

import { cn } from "@/app/lib/utils";
import { ORDER_TABS } from "@/app/lib/order";
import { OrderStatus } from "@/app/types/data-type";

interface OrderTabsProps {
    active: OrderStatus | "";
    counts: Record<string, number> | null;
    onChange: (status: OrderStatus | "") => void;
}

export function OrderTabs({ active, counts, onChange }: OrderTabsProps) {
    const total = Object.values(counts ?? {}).reduce((sum, n) => sum + n, 0);

    return (
        <div role="tablist" className="flex gap-1 overflow-x-auto p-1.5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            {ORDER_TABS.map(({ value, label }) => {
                const count = value === "" ? total : counts?.[value] ?? 0;
                const isActive = active === value;
                const urgent = value === "paid" && count > 0;
                return (
                    <button
                        key={value || "all"}
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(value)}
                        className={cn(
                            "flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm whitespace-nowrap transition-colors",
                            isActive ? "bg-[rgb(217,47,74)] text-white" : "text-gray-600 hover:bg-gray-100"
                        )}
                    >
                        {label}
                        <span className={cn(
                            "min-w-5 px-1.5 rounded-full text-[11px] font-bold text-center",
                            isActive ? "bg-white/25" : urgent ? "bg-[rgb(217,47,74)] text-white" : "bg-gray-100 text-gray-600"
                        )}>
                            {count.toLocaleString('fa-IR')}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}