"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AdminOrderDetail, OrderStatus } from "@/app/types/data-type";
import { NEXT_STATUS, STATUS_LABELS } from "@/app/lib/order";

interface OrderDetailProps {
    order: AdminOrderDetail;
    loading?: boolean;
    onBack: () => void;
    onStatus: (status: OrderStatus, trackingCode: string) => void;
}

const fa = (n: number | null) => n?.toLocaleString('fa-IR') ?? "—";

export function OrderDetail({ order, loading = false, onBack, onStatus }: OrderDetailProps) {
    const [code, setCode] = useState("");
    const next = NEXT_STATUS[order.status];
    const a = order.shipping;

    return (
        <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4 text-sm">
            <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold">
                    سفارش #{fa(order.id)} - {STATUS_LABELS[order.status]}
                </h2>
                <AppButton tone="secondary" onClick={onBack}>بازگشت</AppButton>
            </div>

            <div className="space-y-1 text-gray-700">
                <p>گیرنده: {a.receiver_name} | {a.phone} | کاربر {fa(order.user_id)}</p>
                <p>{a.title}: {a.province}، {a.city}، {a.address}، پلاک {a.plate}، واحد {a.unit || "—"}</p>
                <p>کد پستی: {a.postal_code}</p>
                <p>ثبت: {new Date(order.created_at).toLocaleString('fa-IR')}
                    {order.paid_at && ` | پرداخت: ${new Date(order.paid_at).toLocaleString('fa-IR')}`}</p>
                <p>کد پیگیری پرداخت: {order.ref_id ?? "—"} | کد رهگیری پست: {order.tracking_code || "—"}</p>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-center">
                    <thead className="text-gray-500">
                        <tr>
                            {["کالا", "تعداد", "قیمت اصلی", "تخفیف", "قیمت فروش", "موجودی لحظه فروش", "فروش قبلی"]
                                .map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((i) => (
                            <tr key={i.product_id} className="border-t">
                                <td className="p-2">{i.name}</td>
                                <td>{fa(i.quantity)}</td>
                                <td>{fa(i.original_price)}</td>
                                <td>{fa(i.discount)}٪</td>
                                <td>{fa(i.unit_price)}</td>
                                <td>{fa(i.stock_at_sale)}</td>
                                <td>{fa(i.sales_at_sale)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <p className="font-bold">مبلغ کل: {fa(order.amount)} تومان</p>

            {next && (
                <div className="flex flex-wrap items-center gap-2">
                    {next === "shipped" && (
                        <AppInput placeholder="کد رهگیری پست" value={code} onChange={setCode} />
                    )}
                    <AppButton size="lg" loading={loading} onClick={() => onStatus(next, code)}>
                        تغییر به «{STATUS_LABELS[next]}»
                    </AppButton>
                </div>
            )}
        </div>
    );
}