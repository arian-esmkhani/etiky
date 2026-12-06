"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { useToast } from "@/app/ui/toast";

interface ProductSearchProps {
    loading?: boolean;
    onSearch: (id: number) => void;
    onCreate: () => void;
}

export function ProductSearch({ loading = false, onSearch, onCreate }: ProductSearchProps) {
    const toast = useToast();
    const [id, setId] = useState("");

    const handleSearch = () => {
        const value = Number(id);
        if (!Number.isInteger(value) || value < 1 || value > 999999) {
        toast.warning("شناسه محصول معتبر نیست");
        return;
        }
        onSearch(value);
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl
        border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2">
            <AppInput
            type="number"
            placeholder="شناسه محصول"
            value={id}
            onChange={setId}
            />
            <AppButton size="lg" onClick={handleSearch} loading={loading}>
            جستجو
            </AppButton>
        </div>
        <AppButton size="lg" onClick={onCreate} disabled={loading}>
            + محصول جدید
        </AppButton>
        </div>
    );
}