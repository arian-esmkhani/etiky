'use client'

import { useEffect, useState } from "react";
import { AddressForm } from "@/app/components/checkout/address-form";
import { useOrder } from "@/app/hooks/use-order";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useToast } from "@/app/ui/toast";
import { EMPTY_ADDRESS } from "@/app/lib/order";
import { Address } from "@/app/types/data-type";

export default function AddressPage() {
    const toast = useToast();
    const { getAddress, saveAddress, loading } = useOrder();
    const { handleError } = useAuthGuard();
    const [initial, setInitial] = useState<Address | null>(null);

    useEffect(() => {
        let active = true;
        getAddress()
            .then(({ address }) => { if (active) setInitial(address ?? EMPTY_ADDRESS); })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [getAddress, handleError]);

    const handleSubmit = async (address: Address) => {
        try {
            await saveAddress(address);
            toast.success("آدرس با موفقیت ذخیره شد");
        } catch (err) {
            handleError(err);
        }
    };

    if (!initial) return null;

    return (
        <div dir="rtl" className="max-w-2xl mx-auto px-3 pt-4 pb-28 md:pb-8 space-y-4">
            <h1 className="text-2xl font-bold text-[rgb(217,47,74)]">تغییر آدرس</h1>
            <AddressForm initial={initial} loading={loading} onSubmit={handleSubmit} />
        </div>
    );
}