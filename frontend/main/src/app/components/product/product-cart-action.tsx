"use client"

import { Minus, Plus, ShoppingBag } from "lucide-react";
import { AppButton } from "@/app/ui/button";

interface ProductCartActionProps {
    quantity: number;
    isInCart: boolean;
    stock: number;
    loading?: boolean;
    onAdd: () => void;
    onIncrement: () => void;
    onDecrement: () => void;
}

export function ProductCartAction({
    quantity,
    isInCart,
    stock,
    loading = false,
    onAdd,
    onIncrement,
    onDecrement,
}: ProductCartActionProps) {
    if (!isInCart) {
        return (
            <AppButton
                size="lg"
                className="w-full py-3 rounded-xl gap-2"
                onClick={onAdd}
                disabled={stock === 0}
                loading={loading}
            >
                <ShoppingBag className="w-5 h-5" />
                {stock === 0 ? "ناموجود" : "افزودن به سبد خرید"}
            </AppButton>
        );
    }

    return (
        <div className="w-full flex items-center justify-between bg-gray-100 rounded-xl overflow-hidden">
            <button
                onClick={onIncrement}
                disabled={loading || quantity >= stock}
                aria-label="افزایش تعداد"
                className="flex-1 py-3 flex items-center justify-center hover:bg-gray-200
                transition-colors disabled:opacity-50"
            >
                <Plus className="w-5 h-5" />
            </button>
            <span className="min-w-14 text-center font-bold text-lg">
                {quantity.toLocaleString('fa-IR')}
            </span>
            <button
                onClick={onDecrement}
                disabled={loading}
                aria-label="کاهش تعداد"
                className="flex-1 py-3 flex items-center justify-center hover:bg-gray-200
                transition-colors disabled:opacity-50"
            >
                <Minus className="w-5 h-5" />
            </button>
        </div>
    );
}