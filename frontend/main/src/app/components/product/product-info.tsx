import { ChevronLeft } from "lucide-react";
import { ProductDto } from "@/app/types/data-type";
import { ProductPrice } from "./product-price";
import { ProductDescription } from "./product-description";

const LOW_STOCK_LIMIT = 7;

function StockBadge({ count }: { count: number }) {
    const inStock = count > 0;
    const isLow = inStock && count < LOW_STOCK_LIMIT;

    return (
        <div className="flex items-center gap-2 text-sm flex-wrap">
            <span className={`flex items-center gap-1.5 font-medium ${inStock ? "text-green-600" : "text-red-600"}`}>
                <span className="w-2 h-2 rounded-full bg-current" />
                {inStock ? "موجود" : "ناموجود"}
            </span>
            {isLow && (
                <span className="text-orange-500 text-xs sm:text-sm">
                    تنها {count.toLocaleString('fa-IR')} عدد باقی مانده
                </span>
            )}
        </div>
    );
}

export function ProductInfo({ product }: { product: ProductDto }) {
    return (
        <div className="space-y-4">
            <div className="space-y-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm bg-[rgb(217,47,74)]/10 text-[rgb(217,47,74)]
                    px-3 py-1 rounded-full font-medium">
                        {product.mark}
                    </span>
                    {(product.tags ?? []).map((tag) => (
                        <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                            {tag}
                        </span>
                    ))}
                </div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 leading-snug">
                    {product.name}
                </h1>
            </div>

            <ProductPrice
                price={product.price}
                finalPrice={product.final_price}
                discount={product.discount}
            />

            <div className="flex items-center gap-3 flex-wrap">
                <StockBadge count={product.count} />
                {product.sales_count > 0 && (
                    <>
                        <span className="text-gray-300 select-none">|</span>
                        <span className="text-sm text-gray-500">
                            {product.sales_count.toLocaleString('fa-IR')} فروش
                        </span>
                    </>
                )}
            </div>

            {product.description && <ProductDescription text={product.description} />}

            {(product.features ?? []).length > 0 && (
                <ul className="space-y-2 border-t border-gray-100 pt-4">
                    {product.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-2 text-[13px] sm:text-sm text-gray-600">
                            <ChevronLeft className="w-4 h-4 text-[rgb(217,47,74)] shrink-0" />
                            <span>{feature}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}