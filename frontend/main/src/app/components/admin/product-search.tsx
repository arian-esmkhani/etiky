"use client"

import { FormEvent, useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { toEnglishDigits } from "@/app/lib/order";

interface ProductSearchProps {
    loading?: boolean;
    onSearch: (q: string) => void;
    onCreate: () => void;
}

export function ProductSearch({ loading = false, onSearch, onCreate }: ProductSearchProps) {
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
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <AppInput placeholder="شناسه، نام، برند، تگ یا ویژگی" value={value} onChange={setValue} />
                <AppButton size="lg" loading={loading}>جستجو</AppButton>
            </form>
            <AppButton size="lg" onClick={onCreate}>+ محصول جدید</AppButton>
        </div>
    );
}