"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppSelect } from "@/app/ui/select-lable";
import { FormField } from "@/app/ui/form-field";
import { useToast } from "@/app/ui/toast";
import { PriceChangeMode, PriceChangeReq } from "@/app/types/data-type";
import {
    buildPriceChangeReq,
    describePriceChange,
    emptyPriceChangeForm,
    PRICE_DIRECTION_OPTIONS,
    PRICE_MODE_OPTIONS,
    PriceChangeFormValues,
    validatePriceChange,
} from "@/app/lib/price-change";

interface PriceChangeFormProps {
    loading?: boolean;
    onSubmit: (req: PriceChangeReq) => Promise<boolean>;
}

export function PriceChangeForm({ loading = false, onSubmit }: PriceChangeFormProps) {
    const toast = useToast();
    const [values, setValues] = useState<PriceChangeFormValues>(emptyPriceChangeForm);
    const [confirming, setConfirming] = useState(false);

    // Any edit cancels a pending confirmation, so the summary never goes stale
    const set = <K extends keyof PriceChangeFormValues>(field: K) => (value: PriceChangeFormValues[K]) => {
        setConfirming(false);
        setValues((prev) => ({ ...prev, [field]: value }));
    };

    const handleApply = () => {
        const error = validatePriceChange(values);
        if (error) return toast.warning(error);
        setConfirming(true);
    };

    const handleConfirm = async () => {
        if (await onSubmit(buildPriceChangeReq(values))) setValues(emptyPriceChangeForm);
        setConfirming(false);
    };

    return (
        <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="نوع تغییر">
                    <AppSelect className="w-full" value={values.mode} options={PRICE_MODE_OPTIONS}
                        onChange={(v) => set("mode")(v as PriceChangeMode)} />
                </FormField>
                <FormField label="جهت تغییر">
                    <AppSelect className="w-full" value={values.direction} options={PRICE_DIRECTION_OPTIONS}
                        onChange={(v) => set("direction")(v as "up" | "down")} />
                </FormField>
                <FormField label={values.mode === "percent" ? "درصد" : "مقدار (تومان)"}>
                    <AppInput className="w-full" value={values.value} onChange={set("value")} />
                </FormField>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer w-fit">
                <input type="checkbox" checked={values.useRange}
                    onChange={(e) => set("useRange")(e.target.checked)}
                    className="accent-[rgb(217,47,74)]" />
                فقط برای بازه قیمتی مشخص (بر اساس قیمت فعلی)
            </label>

            {values.useRange && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="از قیمت (تومان)" hint="خالی = بدون حداقل">
                        <AppInput className="w-full" value={values.min} onChange={set("min")} />
                    </FormField>
                    <FormField label="تا قیمت (تومان)" hint="خالی = بدون حداکثر">
                        <AppInput className="w-full" value={values.max} onChange={set("max")} />
                    </FormField>
                </div>
            )}

            {confirming ? (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-red-600">
                        {describePriceChange(values)}؟ این عمل برگشت‌پذیر نیست
                    </span>
                    <AppButton size="lg" onClick={handleConfirm} loading={loading}>بله، اعمال شود</AppButton>
                    <AppButton size="lg" tone="secondary" onClick={() => setConfirming(false)} disabled={loading}>
                        انصراف
                    </AppButton>
                </div>
            ) : (
                <AppButton size="lg" onClick={handleApply} disabled={loading}>اعمال تغییر قیمت</AppButton>
            )}
        </div>
    );
}