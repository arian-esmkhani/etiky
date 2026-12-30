'use client'

import { useProduct } from "@/app/hooks/use-product";
import { useCart } from "@/app/hooks/use-cart";
import { ProductDto } from "@/app/types/data-type";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState, useCallback } from "react";
import { Truck, Shield, BadgeCheck } from "lucide-react";
import { useToast } from "@/app/ui/toast";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { ProductGallery } from "@/app/components/product/product-gallery";
import { ProductInfo } from "@/app/components/product/product-info";
import { ProductCartAction } from "@/app/components/product/product-cart-action";
import { OutOfStockError } from "@/app/lib/auth";
import { ProductVariants } from "@/app/components/product/product-variants";
import { ShippedPhotos } from "@/app/components/product/shipped-photos";
import { WishlistButton } from "@/app/components/wishlist/wishlist-button";
import { StockAlertButton } from "@/app/components/notifications/stock-alert-button";
import { RecommendationSlider } from "@/app/components/recommendation-slider";
import { ReviewSection } from "@/app/components/review/review-section";

const GUARANTEES = [
    { icon: Truck, label: "ارسال رایگان" },
    { icon: Shield, label: "گارانتی سلامت" },
    { icon: BadgeCheck, label: "گارانتی قیمت" },
];

export default function ProductDetailPage() {
    const toast = useToast();
    const { getProductByID, loading } = useProduct();
    const {
        getProductQuantity,
        addToCart,
        updateCartItem,
        removeFromCart,
        loading: cartLoading,
    } = useCart();
    const { isAuthenticated } = useAuthStatus();
    const { redirectToLogin, handleError } = useAuthGuard();
    const [product, setProduct] = useState<ProductDto | null>(null);
    const [selectedImage, setSelectedImage] = useState<string>('');
    const [cartQuantity, setCartQuantity] = useState<number>(0);
    const [isInCart, setIsInCart] = useState<boolean>(false);
    const params = useParams<{ id: string }>();
    const productId = useMemo(() => parseInt(params.id), [params.id]);

    // Cart status is optional here: skipped for guests, silent on failure
    const refreshCartStatus = useCallback(async () => {
        if (!productId || !isAuthenticated) return;
        try {
            const result = await getProductQuantity(productId);
            if (result) {
                setCartQuantity(result.quantity);
                setIsInCart(result.inCart);
            }
        } catch {
            // ignore
        }
    }, [productId, isAuthenticated, getProductQuantity]);

    const refreshAll = useCallback(async () => {
        const [, data] = await Promise.all([
            refreshCartStatus(),
            getProductByID(productId).catch(() => null),
        ]);
        if (data) setProduct(data);
    }, [refreshCartStatus, getProductByID, productId]);

    useEffect(() => {
        if (!productId) return;
        getProductByID(productId)
            .then((data) => {
                if (data) {
                    setProduct(data);
                    setSelectedImage(data.image_url);
                }
            })
            .catch(() => {}); // "not found" state is rendered below
    }, [getProductByID, productId]);

    // Initial cart status: setState only inside the promise callback (lint-safe)
    useEffect(() => {
        if (!productId || !isAuthenticated) return;
        let active = true;
        getProductQuantity(productId)
            .then((result) => {
                if (!active || !result) return;
                setCartQuantity(result.quantity);
                setIsInCart(result.inCart);
            })
            .catch(() => {}); // cart status is optional for this page
        return () => { active = false; };
    }, [productId, isAuthenticated, getProductQuantity]);

    // Runs a cart action; on 401 shows toast and redirects to login
    const run = async <T,>(action: () => Promise<T>): Promise<T | null> => {
    try {
        return await action();
    } catch (err) {
        handleError(err);
        if (err instanceof OutOfStockError) await refreshAll();
        return null;
    }
};

    const handleAddToCart = async () => {
        // Known guest: skip the request and go straight to login
        if (isAuthenticated === false) {
            toast.warning("برای افزودن محصول به سبد خرید ابتدا وارد حساب کاربری شوید");
            redirectToLogin();
            return;
        }
        const result = await run(() => addToCart(productId));
        if (result) {
            await refreshAll()
            toast.success("با موفقیت به سبد خرید افزوده شد");
        }
    };

    const handleIncrement = async () => {
        const result = await run(() => updateCartItem(productId, true));
        if (result) await refreshAll();
    };

    const handleDecrement = async () => {
        if (cartQuantity === 1) {
            const result = await run(() => removeFromCart(productId));
            if (result) {
                await await refreshAll();
                toast.info("محصول از سبد خرید کنار گذاشته شد");
            }
        } else if (cartQuantity > 1) {
            const result = await run(() => updateCartItem(productId, false));
            if (result) await refreshAll();
        }
    };

    if (loading && !product) {
        return (
            <div dir="rtl" className="min-h-[60vh] flex items-center justify-center">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-[rgb(217,47,74)] border-t-transparent" />
            </div>
        );
    }

    if (!product) {
        return (
            <div dir="rtl" className="min-h-[60vh] flex items-center justify-center">
                <p className="text-gray-500 text-lg">محصولی یافت نشد</p>
            </div>
        );
    }

    const galleryImages = [product.image_url, ...(product.images ?? [])];

    return (
        <div dir="rtl" className="px-2 sm:px-4 pt-3 sm:pt-6 pb-28 md:pb-8">
            <div className="max-w-6xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl
            shadow-[rgb(207,192,194)]/50 border border-gray-100 overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10 p-3 sm:p-6 lg:p-10">
                    <div className="md:sticky md:top-44 md:self-start">
                        <ProductGallery
                            name={product.name}
                            images={galleryImages}
                            selected={selectedImage}
                            discount={product.discount}
                            onSelect={setSelectedImage}
                        />
                    </div>

                    <div className="space-y-5">
                        <ProductInfo product={product} />

                        <div className="space-y-4 border-t border-gray-100 pt-4">
                            <ProductVariants
                                currentId={product.id}
                                variants={product.variants} 
                            />
                            <ProductCartAction
                                quantity={cartQuantity}
                                isInCart={isInCart}
                                stock={product.count}
                                loading={cartLoading}
                                onAdd={handleAddToCart}
                                onIncrement={handleIncrement}
                                onDecrement={handleDecrement}
                            />
                            {product.count === 0 && <StockAlertButton key={product.id} productId={product.id} />}
                            <WishlistButton key={product.id} productId={product.id} />
                            <div className="grid grid-cols-3 gap-2">
                                {GUARANTEES.map(({ icon: Icon, label }) => (
                                    <div key={label} className="flex flex-col sm:flex-row items-center
                                    justify-center gap-1.5 text-[11px] sm:text-xs text-gray-600 text-center">
                                        <Icon className="w-4 h-4 text-[rgb(217,47,74)] shrink-0" />
                                        <span>{label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <ShippedPhotos name={product.name} images={product.shipped_images ?? []} />
            <ReviewSection key={`review-${product.id}`} productId={product.id} />
            <RecommendationSlider key={product.id} productIds={[product.id]}
            tags={product.tags ?? []} title="محصولات مرتبط" />
        </div>
    );
}