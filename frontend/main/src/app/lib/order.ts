import { Address, OrderStatus } from "../types/data-type";

export const STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "در انتظار پرداخت",
    paid: "پرداخت شده",
    preparing: "در حال آماده‌سازی",
    shipped: "تحویل به پست",
    delivered: "تحویل داده شده",
    failed: "ناموفق",
};

export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
    paid: "preparing",
    preparing: "shipped",
    shipped: "delivered",
};

export const PROVINCES = [
    "آذربایجان شرقی", "آذربایجان غربی", "اردبیل", "اصفهان", "البرز", "ایلام", "بوشهر", "تهران",
    "چهارمحال و بختیاری", "خراسان جنوبی", "خراسان رضوی", "خراسان شمالی", "خوزستان", "زنجان",
    "سمنان", "سیستان و بلوچستان", "فارس", "قزوین", "قم", "کردستان", "کرمان", "کرمانشاه",
    "کهگیلویه و بویراحمد", "گلستان", "گیلان", "لرستان", "مازندران", "مرکزی", "هرمزگان", "همدان", "یزد",
];

export const EMPTY_ADDRESS: Address = {
    province: "", city: "", address: "", postal_code: "", plate: "",
    unit: "", title: "منزل", receiver_name: "", phone: "",
};

// Persian/Arabic digits -> English
export const toEnglishDigits = (v: string) =>
    v.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 0xf));

export function validateAddress(a: Address): string | null {
    if (!a.province) return "استان را انتخاب کنید";
    if (a.city.trim().length < 2) return "شهر را وارد کنید";
    if (a.address.trim().length < 10) return "آدرس را کامل‌تر وارد کنید";
    if (!/^\d{10}$/.test(a.postal_code)) return "کد پستی باید ۱۰ رقم باشد";
    if (!a.plate.trim()) return "پلاک را وارد کنید";
    if (a.receiver_name.trim().length < 3) return "نام گیرنده را وارد کنید";
    if (!/^09\d{9}$/.test(a.phone)) return "شماره تماس معتبر نیست";
    return null;
}

export const MAHEX_NAME = "ماهکس";
export const MAHEX_TRACKING_URL = "https://mahex.com/tracking";

// Steps shown in the customer's progress bar
export const STATUS_STEPS: OrderStatus[] = ["paid", "preparing", "shipped", "delivered"];

export const ORDER_TABS: { value: OrderStatus | ""; label: string }[] = [
    { value: "", label: "همه" },
    { value: "paid", label: "در انتظار آماده‌سازی" },
    { value: "preparing", label: "آماده‌سازی" },
    { value: "shipped", label: "تحویل به پست" },
    { value: "delivered", label: "تحویل داده شده" },
    { value: "failed", label: "ناموفق" },
];

export type DatePreset = "all" | "today" | "week";

const pad = (n: number) => String(n).padStart(2, "0");

// Local (browser) date as YYYY-MM-DD
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function presetRange(preset: DatePreset): { from: string; to: string } {
    const now = new Date();
    if (preset === "today") {
        const today = toISODate(now);
        return { from: today, to: today };
    }
    if (preset === "week") {
        const start = new Date(now);
        start.setDate(start.getDate() - 6);
        return { from: toISODate(start), to: toISODate(now) };
    }
    return { from: "", to: "" };
}