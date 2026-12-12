'use client'

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AddressForm } from "@/app/components/checkout/address-form";
import { useOrder } from "@/app/hooks/use-order";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { EMPTY_ADDRESS } from "@/app/lib/order";
import { Address } from "@/app/types/data-type";

function CheckoutContent() {
    const router = useRouter();
    const isEdit = useSearchParams().get("edit") === "1";
    const { getAddress, saveAddress, loading } = useOrder();
    const { handleError } = useAuthGuard();
    const [initial, setInitial] = useState<Address | null>(null);

    useEffect(() => {
        let active = true;
        getAddress()
            .then(({ address }) => {
                if (!active) return;
                if (address && !isEdit) router.replace("/checkout/confirm");
                else setInitial(address ?? EMPTY_ADDRESS);
            })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [getAddress, handleError, isEdit, router]);

    const handleSubmit = async (address: Address) => {
        try {
            await saveAddress(address);
            router.push("/checkout/confirm");
        } catch (err) {
            handleError(err);
        }
    };

    if (!initial) return null;

    return (
        <div dir="rtl" className="max-w-2xl mx-auto px-3 pt-4 pb-28 md:pb-8 space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">اطلاعات تحویل</h1>
            <AddressForm initial={initial} loading={loading} onSubmit={handleSubmit} />
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={null}>
            <CheckoutContent />
        </Suspense>
    );
}