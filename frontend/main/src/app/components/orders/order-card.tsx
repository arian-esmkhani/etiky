import { TomanIcon } from "@/app/ui/toman";
import { UserOrder } from "@/app/types/data-type";
import { OrderStatusBar } from "./order-status";
import { OrderTracking } from "./order-tracking";

export function OrderCard({ order }: { order: UserOrder }) {
    const items = order.items ?? [];

    return (
        <div className="p-4 sm:p-5 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
                <span className="font-bold text-gray-800">سفارش #{order.id.toLocaleString('fa-IR')}</span>
                <span>{new Date(order.created_at).toLocaleDateString('fa-IR')}</span>
            </div>

            <OrderStatusBar status={order.status} />

            {items.length > 0 && (
                <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">
                    {items.map((i) => `${i.name} × ${i.quantity.toLocaleString('fa-IR')}`).join("، ")}
                </p>
            )}

            {order.tracking_code && <OrderTracking code={order.tracking_code} />}

            <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                <span className="text-gray-500">مبلغ سفارش</span>
                <span className="flex items-center gap-1 font-bold">
                    {order.amount.toLocaleString('fa-IR')}
                    <TomanIcon className="w-3.5 h-3.5" />
                </span>
            </div>
        </div>
    );
}