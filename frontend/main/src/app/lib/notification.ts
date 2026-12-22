import { NotificationAudience, NotificationSendReq } from "../types/data-type";
import { isSafeHref } from "./utils";
import { toEnglishDigits } from "./order";

export const TITLE_MAX = 120;
export const BODY_MAX = 500;

export const AUDIENCE_OPTIONS: { value: NotificationAudience; label: string }[] = [
    { value: "all", label: "همه کاربران" },
    { value: "user", label: "یک کاربر" },
];

export interface NotificationFormValues {
    mode: NotificationAudience;
    number: string;
    title: string;
    body: string;
    link: string;
}

export const emptyNotificationForm: NotificationFormValues = {
    mode: "all", number: "", title: "", body: "", link: "",
};

const runeLength = (value: string) => [...value.trim()].length;

export function validateNotificationForm(v: NotificationFormValues): string | null {
    if (v.mode === "user" && !/^09\d{9}$/.test(toEnglishDigits(v.number.trim()))) {
        return "شماره موبایل کاربر معتبر نیست";
    }
    const title = runeLength(v.title);
    if (title === 0 || title > TITLE_MAX) return "عنوان الزامی است (حداکثر ۱۲۰ کاراکتر)";
    if (runeLength(v.body) > BODY_MAX) return "متن پیام حداکثر ۵۰۰ کاراکتر است";
    if (v.link.trim() && !isSafeHref(v.link.trim())) return "لینک معتبر نیست (باید با / یا https:// شروع شود)";
    return null;
}

export const buildNotificationReq = (v: NotificationFormValues): NotificationSendReq => ({
    mode: v.mode,
    number: v.mode === "user" ? toEnglishDigits(v.number.trim()) : "",
    title: v.title.trim(),
    body: v.body.trim(),
    link: v.link.trim(),
});

// "5 minutes ago" style label for the list
export function timeAgo(iso: string): string {
    const diff = Math.max(0, Date.now() - new Date(iso).getTime());
    const fa = (n: number) => n.toLocaleString("fa-IR");
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "همین الان";
    if (minutes < 60) return `${fa(minutes)} دقیقه پیش`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${fa(hours)} ساعت پیش`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${fa(days)} روز پیش`;
    return new Date(iso).toLocaleDateString("fa-IR");
}