import { Bell, ClipboardList, FileText, LayoutDashboard, Package, Percent, Image, UserPlus, MessageSquare } from "lucide-react";

export const ADMIN_HOME = { href: "/admin", label: "داشبورد", icon: LayoutDashboard };

export const ADMIN_SECTIONS = [
    { href: "/admin/product", label: "محصولات", icon: Package, description: "جستجو، ایجاد، ویرایش و حذف محصول" },
    { href: "/admin/order", label: "سفارشات", icon: ClipboardList, description: "مشاهده و تغییر وضعیت سفارش‌ها" },
    { href: "/admin/article", label: "مقالات", icon: FileText, description: "ایجاد، انتشار و مدیریت مقالات" },
    { href: "/admin/prices", label: "تغییر قیمت", icon: Percent, description: "تغییر گروهی قیمت محصولات با درصد یا مقدار" },
    { href: "/admin/notifications", label: "اعلان‌ها", icon: Bell, description: "ارسال پیام به یک کاربر یا همه کاربران" },
    { href: "/admin/site", label: "بنر و اسلایدر", icon: Image, description: "تغییر بنر بالای سایت و اسلایدر اصلی" },
    { href: "/admin/admins", label: "ادمین‌ها", icon: UserPlus, description: "ایجاد ادمین جدید" },
    { href: "/admin/reviews", label: "دیدگاه‌ها", icon: MessageSquare, description: "تأیید و حذف نظر کاربران" },
];