'use client'

import { useProduct } from "@/app/hooks/use-product";
import { useCart } from "@/app/hooks/use-cart";
import { ProductDto } from "@/app/types/data-type";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState, useCallback } from "react";
import Image from 'next/image'
import { ShoppingBag, Truck, Shield, ChevronLeft, Plus, Minus, Trash2 } from 'lucide-react';
import { TomanIcon } from '@/app/ui/toman'; 
import { useToast } from "@/app/ui/toast";

export default function ProductDetailPage() {
    const toast = useToast();
    const { getProductByID , loading } = useProduct();
    const { getProductQuantity, addToCart, updateCartItem, removeFromCart, loading: cartLoading, error: hookError } = useCart();
    const [product, setProduct] = useState<ProductDto | null>(null);
    const [selectedImage, setSelectedImage] = useState<string>('');
    const [cartQuantity, setCartQuantity] = useState<number>(0);
    const [isInCart, setIsInCart] = useState<boolean>(false);
    const params = useParams<{ id: string }>();
    const productId = useMemo(() => parseInt(params.id), [params.id]);

    const refreshCartStatus = useCallback(async () => {
        if (!productId) return;
        const result = await getProductQuantity(productId);
        if (result) {
            setCartQuantity(result.quantity);
            setIsInCart(result.inCart);
        }
    }, [productId, getProductQuantity]);

    useEffect(() => {
        const fetchData = async () => {
            const productData = await getProductByID (productId);
            if (productData) {
                setProduct(productData);
                setSelectedImage(productData.image_url);
            }

            const cartData = await getProductQuantity(productId);
            if (cartData) {
                setCartQuantity(cartData.quantity);
                setIsInCart(cartData.inCart);
            }
        };

        if (productId) {
            fetchData();
        }
    }, [getProductByID , getProductQuantity, productId]);

    const formatPrice = (price: number) => {
        return (price).toLocaleString('fa-IR');
    };

    const formatSales = (sales: number) => {
        if (sales > 10) {
            return `+${sales.toLocaleString('fa-IR')}`;
        }
        return sales.toLocaleString('fa-IR');
    };

    const handleAddToCart = async () => {
        const result = await addToCart(productId);
        if (result) {
            await refreshCartStatus();
            toast.success("با موفقیت به سبد خرید افزوده شد")
        } else {
            toast.error(hookError || "مشکل");
        }
    };

    const handleIncrement = async () => {
        const result = await updateCartItem(productId, true);
        if (result) {
            await refreshCartStatus();
        }
    };

    const handleDecrement = async () => {
        if (cartQuantity === 1) {
            const result = await removeFromCart(productId);
            if (result) {
                await refreshCartStatus();
                toast.info("محصول از سبد خرید کنار گذاشته شد")
            }
        } else if (cartQuantity > 1) {
            const result = await updateCartItem(productId, false);
            if (result) {
                await refreshCartStatus();
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen p-4 md:p-6 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 dark:border-indigo-400"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 md:p-6 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-lg">محصولی یافت نشد</p>
                </div>
            </div>
        );
    }

return (
    <div className="p-1 sm:p-4 md:p-5 lg:p-6 xl:p-8">
        <div className="w-full max-w-[98%] xs:max-w-xl sm:max-w-2xl md:max-w-4xl lg:max-w-6xl mx-auto">
            {/* Product Header */}
            <div className="bg-white/89 rounded-lg xs:rounded-xl sm:rounded-2xl
            shadow-lg sm:shadow-xl md:shadow-2xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3
                xs:gap-4 sm:gap-5 md:gap-6 lg:gap-8 p-2 xs:p-3 sm:p-4 md:p-6 lg:p-8">
                    {/* Product Images - Right side */}
                    <div className="order-2 space-y-1.5 xs:space-y-2 sm:space-y-3 md:space-y-4">
                        <div className="relative w-full aspect-square h-[26vh]
                        min-h-40 max-h-[260px] xs:h-[30vh] xs:min-h-[200px]
                        xs:max-h-[300px] sm:h-[38vh] sm:min-h-[280px]
                        sm:max-h-[420px] md:h-[44vh] md:min-h-80
                        md:max-h-[480px] lg:h-auto lg:min-h-0 lg:max-h-none
                        bg-gray-100 rounded-md xs:rounded-lg sm:rounded-xl overflow-hidden">
                            <Image
                                src={"/api" + selectedImage}
                                alt={product.name}
                                fill
                                className="object-cover"
                            />
                            {product.discount > 0 && (
                                <div className="absolute top-1.5 right-1.5 xs:top-2 xs:right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 bg-[rgb(204,4,37)] text-white px-1.5 xs:px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9px] xs:text-[10px] sm:text-xs md:text-sm font-bold leading-none">
                                    {product.discount}% تخفیف
                                </div>
                            )}
                        </div>
                        {/* Thumbnail images */}
                        {product.images && product.images.length > 0 && (
                            <div className="grid grid-cols-4 gap-1 xs:gap-1.5 sm:gap-2 md:gap-2.5 lg:gap-3">
                                {[product.image_url, ...product.images].slice(0, 8).map((img, index) => (
                                    <div 
                                        key={index} 
                                        className={`relative w-full aspect-square min-h-10 xs:min-h-12 sm:min-h-14 md:min-h-16 lg:min-h-14 xl:min-h-16 bg-gray-100 dark:bg-gray-700 rounded xs:rounded-md sm:rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ${
                                            selectedImage === img ? 'ring-1 xs:ring-2 ring-indigo-500 ring-offset-1 xs:ring-offset-2' : 'hover:opacity-80'
                                        }`}
                                        onClick={() => setSelectedImage(img)}
                                    >
                                        <Image
                                            src={"/api" + img}
                                            alt={`${product.name} ${index + 1}`}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info - Left side */}
                    <div className="order-2 lg:order-1 space-y-3 xs:space-y-4 sm:space-y-5 md:space-y-6">
                        <div>
                            <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 mb-1 xs:mb-1.5 sm:mb-2 flex-wrap">
                                <span className="text-[9px] xs:text-[10px] sm:text-xs md:text-sm bg-[rgb(217,47,74)]/30 text-[rgb(204,4,37)] px-1.5 xs:px-2 sm:px-3 py-0.5 sm:py-1 rounded-full font-medium leading-tight">
                                    {product.mark}
                                </span>
                                {product.tags && product.tags.map((tag, index) => (
                                    <span key={index} className="text-[9px] xs:text-[10px] sm:text-xs bg-gray-100 px-1 xs:px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-gray-600 leading-tight">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <h1 className="text-sm xs:text-base sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-gray-900 leading-snug">
                                {product.name}
                            </h1>
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline gap-1.5 xs:gap-2 sm:gap-3 flex-wrap">
                            <span className="text-xl xs:text-2xl sm:text-3xl lg:text-4xl font-bold text-[rgb(211,45,73)] flex items-center gap-0.5 xs:gap-1">
                                {formatPrice(product.final_price)}
                                <TomanIcon className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5 text-[rgb(217,47,74)] " />
                            </span>
                            {product.discount > 0 && (
                                <span className="text-xs xs:text-sm sm:text-base md:text-lg text-gray-400 line-through flex items-center gap-0.5 xs:gap-1">
                                    {formatPrice(product.price)}
                                    <TomanIcon className="w-2.5 h-2.5 xs:w-3 xs:h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-gray-400" />
                                </span>
                            )}
                            {product.discount > 0 && (
                                <span className="text-[9px] xs:text-[10px] sm:text-xs md:text-sm bg-green-100 text-green-600 px-1 xs:px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full leading-tight">
                                    {Math.round(((product.price - product.final_price) / product.price) * 100)}% تخفیف
                                </span>
                            )}
                        </div>

                        {/* Stock & Sales */}
                        <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3 md:gap-4 text-[10px] xs:text-[11px] sm:text-xs md:text-sm flex-wrap">
                            <div className={`flex items-center gap-0.5 xs:gap-1 sm:gap-2 ${product.count > 0 ? "text-green-600 " : "text-red-600 "}`}>
                                <span className="w-1 h-1 xs:w-1.5 xs:h-1.5 sm:w-2 sm:h-2 rounded-full inline-block bg-current shrink-0"></span>
                                {product.count > 0 ? "موجود" : "ناموجود"}
                            </div>
                            {product.sales_count > 0 && (
                                <>
                                    <span className="text-gray-300 text-[9px] xs:text-[10px] sm:text-xs select-none">|</span>
                                    <span className="text-gray-600 text-[10px] xs:text-[11px] sm:text-xs md:text-sm">
                                        {formatSales(product.sales_count)} فروش
                                    </span>
                                </>
                            )}
                            {product.count > 0 && product.count < 7 && (
                                <>
                                    <span className="text-gray-300 text-[9px] xs:text-[10px] sm:text-xs select-none">|</span>
                                    <span className="text-orange-500 text-[9px] xs:text-[10px] sm:text-xs">
                                        تنها {product.count} عدد باقی مانده
                                    </span>
                                </>
                            )}
                        </div>

                        {/* Description */}
                        {product.description && (
                            <div className="border-t border-gray-200 pt-2 xs:pt-3 sm:pt-4">
                                <p className="text-gray-600 leading-relaxed text-justify text-[11px] xs:text-xs sm:text-sm md:text-base">
                                    {product.description}
                                </p>
                            </div>
                        )}

                        {/* Features */}
                        {product.features && product.features.length > 0 && (
                            <div className="border-t border-gray-200 pt-2 xs:pt-3 sm:pt-4">
                                <h3 className="font-semibold text-gray-900 mb-1 xs:mb-1.5 sm:mb-2 text-xs xs:text-sm sm:text-base">ویژگی‌ها</h3>
                                <ul className="space-y-0.5 xs:space-y-1 sm:space-y-1.5">
                                    {product.features.map((feature, index) => (
                                        <li key={index} className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 text-[10px] xs:text-[11px] sm:text-sm md:text-sm text-gray-600 whitespace-nowrap overflow-hidden text-ellipsis">
                                            <ChevronLeft className="w-2.5 h-2.5 xs:w-3 xs:h-3 sm:w-3.5 sm:h-3.5 md:w-4 md:h-4 text-[rgb(217,47,74)] shrink-0" />
                                            <span className="truncate">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Cart Actions */}
                        <div className="flex flex-wrap gap-1.5 xs:gap-2 sm:gap-3 pt-2 xs:pt-3 sm:pt-4 border-t border-gray-200 ">
                            {!isInCart ? (
                                <button 
                                    onClick={handleAddToCart}
                                    className="w-full bg-[rgb(217,47,74)] hover:bg-[rgb(214,42,71)] text-white font-semibold py-2 xs:py-2.5 sm:py-3 md:py-3.5 px-3 xs:px-4 sm:px-6 rounded-md xs:rounded-lg sm:rounded-xl transition-colors flex items-center justify-center gap-1 xs:gap-1.5 sm:gap-2 text-xs xs:text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={product.count === 0 || cartLoading}
                                >
                                    <ShoppingBag className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
                                    افزودن به سبد خرید
                                </button>
                            ) : (
                                <div className="w-full flex items-center justify-between bg-gray-100 rounded-md xs:rounded-lg sm:rounded-xl overflow-hidden">
                                    <button 
                                        onClick={handleDecrement}
                                        disabled={cartLoading}
                                        className="flex-1 py-2 xs:py-2.5 sm:py-3 md:py-3.5 px-2 xs:px-3 sm:px-4 hover:bg-gray-200 transition-colors flex items-center justify-center disabled:opacity-50"
                                    >
                                        {cartQuantity === 0 ? (
                                            <Trash2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5 text-red-500" />
                                        ) : (
                                            <Minus className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
                                        )}
                                    </button>
                                    <span className="min-w-8 xs:min-w-10 sm:min-w-12 text-center font-bold text-sm xs:text-base sm:text-lg md:text-xl">
                                        {cartQuantity === 0 ? (
                                            <Trash2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5 inline-block text-red-500" />
                                        ) : (
                                            cartQuantity
                                        )}
                                    </span>
                                    <button 
                                        onClick={handleIncrement}
                                        disabled={cartLoading || product.count === 0}
                                        className="flex-1 py-2 xs:py-2.5 sm:py-3 md:py-3.5 px-2 xs:px-3 sm:px-4 hover:bg-gray-200 transition-colors flex items-center justify-center disabled:opacity-50"
                                    >
                                        <Plus className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Shipping info */}
                        <div className="flex flex-row items-center justify-between gap-1 xs:gap-2 sm:gap-3 pt-2 xs:pt-3 sm:pt-4 border-t border-gray-200 ">
                            <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 text-[9px] xs:text-[10px] sm:text-xs md:text-sm text-gray-600 whitespace-nowrap min-w-0">
                                <Truck className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 text-[rgb(217,47,74)] shrink-0" />
                                <span className="truncate">ارسال رایگان</span>
                            </div>
                            <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 text-[9px] xs:text-[10px] sm:text-xs md:text-sm text-gray-600 whitespace-nowrap min-w-0">
                                <Shield className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 text-[rgb(217,47,74)] shrink-0" />
                                <span className="truncate">گارانتی سلامت</span>
                            </div>
                            <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 text-[9px] xs:text-[10px] sm:text-xs md:text-sm text-gray-600 whitespace-nowrap min-w-0">
                                <span className="inline-flex items-center justify-center w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 text-[rgb(217,47,74)] font-bold leading-none shrink-0">✓</span>
                                <span className="truncate">گارانتی قیمت</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);
}