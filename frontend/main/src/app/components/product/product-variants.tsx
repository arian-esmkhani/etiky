import Link from "next/link";
import { cn } from "@/app/lib/utils";
import { VARIANT_LABELS } from "@/app/lib/product-variant";
import { VariantDto } from "@/app/types/data-type";

interface ProductVariantsProps {
    currentId: number;
    variants?: VariantDto[];
}

// Only versions that exist are listed; a single version means no switcher
export function ProductVariants({ currentId, variants }: ProductVariantsProps) {
    if (!variants || variants.length < 2) return null;

    return (
        <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-800">نسخه محصول</p>
            <div className="flex flex-wrap gap-2">
                {variants.map((v) => {
                    const active = v.id === currentId;
                    const soldOut = v.count === 0;
                    return (
                        <Link
                            key={v.id}
                            href={`/product/${v.id}`}
                            scroll={false}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "px-4 py-2 rounded-xl text-sm border transition-colors",
                                active
                                    ? "border-[rgb(217,47,74)] bg-[rgb(217,47,74)]/10 text-[rgb(217,47,74)] font-bold"
                                    : "border-gray-200 text-gray-700 hover:border-[rgb(217,47,74)]",
                                soldOut && !active && "opacity-50"
                            )}
                        >
                            {VARIANT_LABELS[v.variant]}
                            {soldOut && <span className="mr-1 text-[11px]">(ناموجود)</span>}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}