import { TomanIcon } from "@/app/ui/toman";

interface ProductPriceProps {
    price: number;
    finalPrice: number;
    discount: number;
}

export function ProductPrice({ price, finalPrice, discount }: ProductPriceProps) {
    return (
        <div className="flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1 text-3xl sm:text-4xl font-extrabold text-[rgb(217,47,74)]">
                {finalPrice.toLocaleString('fa-IR')}
                <TomanIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            {discount > 0 && (
                <span className="flex items-center gap-1 text-sm sm:text-base text-gray-400 line-through">
                    {price.toLocaleString('fa-IR')}
                    <TomanIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
            )}
        </div>
    );
}