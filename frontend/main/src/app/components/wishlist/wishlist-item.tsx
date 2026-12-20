"use client"

import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Card } from "@/app/ui/card";
import { PreviewProductDto } from "@/app/types/data-type";

interface WishlistItemProps {
    product: PreviewProductDto;
    disabled?: boolean;
    onRemove: (id: number) => void;
}

export function WishlistItem({ product, disabled = false, onRemove }: WishlistItemProps) {
    const router = useRouter();

    return (
        <Card
            imgSrc={"/api" + product.img_url}
            imgAlt={product.name}
            title={product.name}
            variant="magical"
            price={product.final_price}
            oldPrice={product.price}
            discountPercent={product.discount}
            size="found"
            onClick={() => router.push(`/product/${product.id.toString()}`)}
        >
            <button
                type="button"
                disabled={disabled}
                aria-label="حذف از علاقه‌مندی‌ها"
                onClick={(e) => { e.stopPropagation(); onRemove(product.id); }}
                className="mt-3 flex items-center justify-center gap-1.5 mx-auto text-xs text-[rgb(217,47,74)]
                hover:text-[rgb(250,91,117)] transition-colors disabled:opacity-50"
            >
                <Heart className="w-3.5 h-3.5" fill="currentColor" />
                حذف از علاقه‌مندی‌ها
            </button>
        </Card>
    );
}