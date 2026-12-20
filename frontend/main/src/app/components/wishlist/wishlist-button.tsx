"use client"

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/app/hooks/use-wishlist";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useAuthStatus } from "@/app/ui/auth-provider";
import { useToast } from "@/app/ui/toast";
import { cn } from "@/app/lib/utils";

// Optimistic toggle: the heart flips immediately and rolls back on failure
export function WishlistButton({ productId }: { productId: number }) {
    const toast = useToast();
    const { isAuthenticated } = useAuthStatus();
    const { redirectToLogin, handleError } = useAuthGuard();
    const { getStatus, addToWishlist, removeFromWishlist } = useWishlist();
    const [liked, setLiked] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) return;
        let active = true;
        getStatus(productId)
            .then((res) => { if (active) setLiked(res.inWishlist); })
            .catch(() => {}); // status is optional here
        return () => { active = false; };
    }, [productId, isAuthenticated, getStatus]);

    const toggle = async () => {
        if (isAuthenticated === false) {
            toast.warning("برای افزودن به علاقه‌مندی‌ها ابتدا وارد حساب کاربری شوید");
            redirectToLogin();
            return;
        }
        if (busy) return;

        const next = !liked;
        setLiked(next);
        setBusy(true);
        try {
            await (next ? addToWishlist(productId) : removeFromWishlist(productId));
            toast.success(next ? "به علاقه‌مندی‌ها اضافه شد" : "از علاقه‌مندی‌ها حذف شد");
        } catch (err) {
            setLiked(!next);
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={liked}
            className={cn(
                "w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm transition-colors",
                liked
                    ? "border-[rgb(217,47,74)] bg-[rgb(217,47,74)]/10 text-[rgb(217,47,74)] font-bold"
                    : "border-gray-200 text-gray-700 hover:border-[rgb(217,47,74)] hover:text-[rgb(217,47,74)]"
            )}
        >
            <Heart className="w-4 h-4" fill={liked ? "currentColor" : "none"} />
            {liked ? "در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
        </button>
    );
}