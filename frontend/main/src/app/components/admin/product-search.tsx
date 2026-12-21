"use client"

import { FormEvent, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppSelect, SelectOption } from "@/app/ui/select-lable";
import { AdminProductState } from "@/app/types/data-type";
import { toEnglishDigits } from "@/app/lib/order";

const STATE_OPTIONS: SelectOption[] = [
    { value: "", label: "همه محصولات" },
    { value: "active", label: "فعال" },
    { value: "deleted", label: "حذف موقت شده" },
    { value: "low", label: "کم‌موجود و ناموجود" },
];

interface ProductSearchProps {
    loading?: boolean;
    state: AdminProductState;
    onSearch: (q: string) => void;
    onStateChange: (state: AdminProductState) => void;
    onCreate: () => void;
}

export function ProductSearch({
    loading = false, state, onSearch, onStateChange, onCreate,
}: ProductSearchProps) {
    const [value, setValue] = useState("");

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const term = value.trim();
        const digits = toEnglishDigits(term);
        onSearch(/^\d+$/.test(digits) ? digits : term); // numeric query = product id
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl
        border border-gray-100 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                    <AppInput placeholder="شناسه، نام، برند، تگ یا ویژگی" value={value} onChange={setValue} />
                    <AppButton size="lg" loading={loading}>جستجو</AppButton>
                </form>
                <AppSelect
                    className="w-44"
                    value={state}
                    options={STATE_OPTIONS}
                    onChange={(v) => onStateChange(v as AdminProductState)}
                />
            </div>
            <AppButton size="lg" onClick={onCreate}>+ محصول جدید</AppButton>
        </div>
    );
}