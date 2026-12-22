import { Bell, ClipboardList, FileText, LayoutDashboard, Package, Percent } from "lucide-react";

export const ADMIN_HOME = { href: "/admin", label: "داشبورد", icon: LayoutDashboard };

export const ADMIN_SECTIONS = [
    { href: "/admin/product", label: "محصولات", icon: Package, description: "جستجو، ایجاد، ویرایش و حذف محصول" },
    { href: "/admin/order", label: "سفارشات", icon: ClipboardList, description: "مشاهده و تغییر وضعیت سفارش‌ها" },
    { href: "/admin/article", label: "مقالات", icon: FileText, description: "ایجاد، انتشار و مدیریت مقالات" },
    { href: "/admin/prices", label: "تغییر قیمت", icon: Percent, description: "تغییر گروهی قیمت محصولات با درصد یا مقدار" },
    { href: "/admin/notifications", label: "اعلان‌ها", icon: Bell, description: "ارسال پیام به یک کاربر یا همه کاربران" },
];