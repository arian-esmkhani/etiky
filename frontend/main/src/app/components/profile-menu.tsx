"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, LogOut, MapPin, Package, User } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import { useAuthStatus } from "../ui/auth-provider";
import { useToast } from "../ui/toast";
import { cn } from "../lib/utils";
import { usePush } from "../hooks/use-push";

const LINKS = [
  { href: "/orders", label: "سفارشات من", icon: Package },
  { href: "/wishlist", label: "علاقه‌مندی‌ها", icon: Heart },
  { href: "/address", label: "تغییر آدرس", icon: MapPin },
];
const ITEM = "flex w-full items-center gap-2 px-4 py-2.5 text-sm text-gray-700 " +
  "hover:bg-rose-50 hover:text-rose-800 transition-colors";

/**
 * Profile icon with a dropdown.
 * Desktop: opens on hover (CSS only, no re-renders). Mobile/touch: opens on tap.
 */
export function ProfileMenu() {
  const router = useRouter();
  const toast = useToast();
  const { setAuthenticated } = useAuthStatus();
  const { logout, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { detach } = usePush();

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const handleLogout = async () => {
    try {
      await detach(); // this browser must stop receiving this user's pushes
      await logout();
      setAuthenticated(false);
      setOpen(false);
      toast.success("از حساب کاربری خارج شدید");
      router.replace("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در خروج از حساب");
    }
  };

  return (
    <div ref={ref} className="relative group">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="حساب کاربری"
        aria-haspopup="menu"
        aria-expanded={open}
        className="p-1 hover:text-rose-800 transition-colors"
      >
        <User size={22} />
      </button>

      {/* pt-2 keeps hover alive while moving the mouse from icon to menu */}
      <div className={cn(
        "absolute left-0 top-full z-50 pt-2 w-48",
        open ? "block" : "hidden md:group-hover:block"
      )}>
        <div dir="rtl" role="menu" className="overflow-hidden rounded-xl bg-white shadow-lg border border-gray-100">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} role="menuitem" onClick={() => setOpen(false)} className={ITEM}>
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={loading}
            className={cn(ITEM, "border-t border-gray-100 text-[rgb(217,47,74)] disabled:opacity-50")}
          >
            <LogOut className="w-4 h-4" />
            خروج از حساب
          </button>
        </div>
      </div>
    </div>
  );
}