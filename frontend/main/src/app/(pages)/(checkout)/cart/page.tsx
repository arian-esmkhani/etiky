'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/app/hooks/use-cart';
import { TomanIcon } from '@/app/ui/toman';
import { CartDto, CartRes } from '@/app/types/data-type';
import { useToast } from '@/app/ui/toast';
import { useAuthGuard } from '@/app/hooks/use-auth-guard';
import { useRouter } from 'next/navigation';
import { WishlistSection } from '@/app/components/wishlist/wishlist-section';
import { RecommendationSlider } from '@/app/components/recommendation-slider';

export default function CartPage() {
  const toast = useToast();
  const { getCart, updateCartItem, removeFromCart } = useCart();
  const { handleError } = useAuthGuard();
  const [cart, setCart] = useState<CartRes | null>(null);
  const router = useRouter();

  // replace = true: cart requires login, avoid back-button loop
  const fetchCart = useCallback(async () => {
    try {
      const result = await getCart();
      if (result) setCart(result);
    } catch (err) {
      handleError(err, true);
    }
  }, [getCart, handleError]);

  // Initial load: setState only inside the promise callback (lint-safe)
  useEffect(() => {
    let active = true;
    getCart()
      .then((result) => {
        if (active && result) setCart(result);
      })
      .catch((err) => {
        if (active) handleError(err, true);
      });
    return () => { active = false; };
  }, [getCart, handleError]);

  const handleIncrement = async (productId: number) => {
      try {
          if (await updateCartItem(productId, true)) await fetchCart();
      } catch (err) {
          handleError(err);
          await fetchCart(); // show the latest stock
      }
  };

  const handleRemove = async (productId: number) => {
    try {
      if (await removeFromCart(productId)) {
        await fetchCart();
        toast.info("محصول از سبد خرید کنار گذاشته شد");
      }
    } catch (err) {
      handleError(err);
    }
  };

  const handleDecrement = async (productId: number, currentQuantity: number) => {
    if (currentQuantity === 1) return handleRemove(productId);
    try {
      if (await updateCartItem(productId, false)) await fetchCart();
    } catch (err) {
      handleError(err);
    }
  };


  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  if (!cart || !cart.cart || cart.cart.length === 0) {
    return (
      <>
        <div className="min-h-[60vh] bg-gray-50 p-4 md:p-6 flex items-center justify-center">
          <div className="text-center max-w-md">
            <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              سبد خرید خالی است
            </h2>
            <p className="text-gray-500 mb-6">
              محصولات مورد نظر خود را به سبد خرید اضافه کنید
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[rgb(217,47,74)] text-white rounded-xl transition-colors"
            >
              <ArrowRight className="w-5 h-5" />
              شروع خرید
            </Link>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 md:px-6 pb-28 md:pb-8">
          <WishlistSection />
          {cart && <RecommendationSlider productIds={[]} title="پیشنهاد ما" />}
        </div>
      </>
    );
  }

  const totalItems = cart.cart.reduce((sum, item) => sum + item.quantity, 0);
  const originalTotalPrice = cart.cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalDiscount = originalTotalPrice - cart.final_price;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6">
          سبد خرید
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                جمع سبد خرید
              </h2>
              <div className="space-y-3 border-b border-gray-200 pb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    تعداد کالاها
                  </span>
                  <span className="font-medium text-gray-900">
                    {totalItems} عدد
                  </span>
                </div>
                {totalDiscount > 0 && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        قیمت کل (بدون تخفیف)
                      </span>
                      <span className="font-medium text-gray-400 line-through flex items-center gap-0.5">
                        {formatPrice(originalTotalPrice)}
                        <TomanIcon className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-green-600">
                      <span>سود شما از این خرید</span>
                      <span className="font-medium flex items-center gap-0.5">
                        {formatPrice(totalDiscount)}
                        <TomanIcon className="w-3 h-3" />
                      </span>
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-between items-center mt-4 pt-2">
                <span className="text-lg font-bold text-gray-900">
                  مبلغ قابل پرداخت
                </span>
                <span className="text-2xl font-bold text-[rgb(217,47,74)] flex items-center gap-0.5">
                  {formatPrice(cart.final_price)}
                  <TomanIcon className="w-5 h-5" />
                </span>
              </div>

              <button
                  className="w-full mt-6 bg-[rgb(217,47,74)] hover:bg-[rgb(214,42,71)] text-white font-semibold py-3 px-6 rounded-xl transition-colors"
                  onClick={() => router.push('/checkout')}
              >
                  ادامه فرآیند خرید
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {cart.cart.map((item: CartDto) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
              >
                <div className="flex flex-col sm:flex-row gap-4 p-4">
                  {/* Image */}
                  <div className="relative w-full sm:w-32 h-32 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                    <Image
                      src={`/api${item.img_url}`}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <Link
                        href={`/product/${item.product_id}`}
                        className="text-lg font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
                      >
                        {item.name}
                      </Link>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-gray-500">
                          قیمت واحد:
                        </span>
                        {item.discount > 0 ? (
                          <>
                            <span className="text-sm text-gray-400 line-through flex items-center gap-0.5">
                              {formatPrice(item.price)}
                              <TomanIcon className="w-3 h-3" />
                            </span>
                            <span className="text-sm font-medium text-green-600 flex items-center gap-0.5">
                              {formatPrice(item.final_price)}
                              <TomanIcon className="w-3 h-3" />
                            </span>
                            <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                              {item.discount}%
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-medium text-gray-900 flex items-center gap-0.5">
                            {formatPrice(item.price)}
                            <TomanIcon className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                        <button
                          onClick={() => handleDecrement(item.product_id, item.quantity)}
                          className="p-2 hover:bg-gray-200 transition-colors"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="w-4 h-4 text-red-500" />
                          ) : (
                            <Minus className="w-4 h-4" />
                          )}
                        </button>
                        <span className="min-w-10 text-center font-bold text-sm">
                          {item.quantity}
                        </span>
                        <button
                            onClick={() => handleIncrement(item.product_id)}
                            disabled={item.count === 0}
                            className="p-2 hover:bg-gray-200 transition-colors disabled:opacity-50"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemove(item.product_id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <WishlistSection />
        <RecommendationSlider productIds={cart.cart.map((i) => i.product_id)} title="شاید بپسندید" />
      </div>
    </div>
  );
}