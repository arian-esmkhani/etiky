'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOrder } from "@/app/hooks/use-order";
import { useCart } from "@/app/hooks/use-cart";
import { usePayment } from "@/app/hooks/use-payment";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { AppButton } from "@/app/ui/button";
import { TomanIcon } from "@/app/ui/toman";
import { Address, CartRes } from "@/app/types/data-type";

export default function ConfirmPage() {
    const router = useRouter();
    const { getAddress } = useOrder();
    const { getCart } = useCart();
    const { startPayment, loading } = usePayment();
    const { handleError } = useAuthGuard();
    const [data, setData] = useState<{ address: Address; cart: CartRes } | null>(null);

    useEffect(() => {
        let active = true;
        Promise.all([getAddress(), getCart()])
            .then(([{ address }, cart]) => {
                if (!active) return;
                if (!cart?.cart?.length) router.replace("/cart");
                else if (!address) router.replace("/checkout");
                else setData({ address, cart });
            })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [getAddress, getCart, handleError, router]);

    const handlePay = async () => {
        try {
            const result = await startPayment();
            if (result?.payment_url) window.location.href = result.payment_url;
        } catch (err) {
            handleError(err);
        }
    };

    if (!data) return null;
    const { address: a, cart } = data;

    return (
        <div dir="rtl" className="max-w-2xl mx-auto px-3 pt-4 pb-28 md:pb-8 space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">ثبت سفارش</h1>

            <div className="p-4 bg-white rounded-2xl shadow-sm text-sm text-gray-700 space-y-2">
                <div className="flex justify-between">
                    <span className="font-bold">{a.title} - {a.receiver_name}</span>
                    <Link href="/checkout?edit=1" className="text-[rgb(217,47,74)]">ویرایش</Link>
                </div>
                <p>{a.province}، {a.city}، {a.address}، پلاک {a.plate}{a.unit && `، واحد ${a.unit}`}</p>
                <p>کد پستی: {a.postal_code} | تماس: {a.phone}</p>
            </div>

            <div className="p-4 bg-white rounded-2xl shadow-sm text-sm space-y-2">
                {cart.cart.map((item) => (
                    <div key={item.id} className="flex justify-between gap-3">
                        <span>{item.name} × {item.quantity.toLocaleString('fa-IR')}</span>
                        <span>{item.final_price.toLocaleString('fa-IR')}</span>
                    </div>
                ))}
                <div className="flex justify-between border-t pt-3 text-lg font-bold">
                    <span>مبلغ قابل پرداخت</span>
                    <span className="flex items-center gap-1">
                        {cart.final_price.toLocaleString('fa-IR')}
                        <TomanIcon className="w-4 h-4" />
                    </span>
                </div>
            </div>

            <AppButton size="lg" className="w-full py-3" onClick={handlePay} loading={loading}>
                پرداخت
            </AppButton>
        </div>
    );
}