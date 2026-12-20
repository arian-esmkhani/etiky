import { PriceChangeMode, PriceChangeReq } from "../types/data-type";
import { SelectOption } from "../ui/select-lable";
import { toEnglishDigits } from "./order";

const MAX_PRICE = 999_999_999;

export const PRICE_MODE_OPTIONS: SelectOption[] = [
    { value: "percent", label: "درصد" },
    { value: "amount", label: "مقدار (تومان)" },
];

export const PRICE_DIRECTION_OPTIONS: SelectOption[] = [
    { value: "up", label: "افزایش" },
    { value: "down", label: "کاهش" },
];

export interface PriceChangeFormValues {
    mode: PriceChangeMode;
    direction: "up" | "down";
    value: string;
    useRange: boolean;
    min: string;
    max: string;
}

export const emptyPriceChangeForm: PriceChangeFormValues = {
    mode: "percent", direction: "up", value: "", useRange: false, min: "", max: "",
};

// Empty input counts as 0 (= no limit) for range fields
const num = (v: string) => (v.trim() === "" ? 0 : Number(toEnglishDigits(v.trim())));
const isWhole = (n: number) => Number.isInteger(n) && n >= 0 && n <= MAX_PRICE;

export function validatePriceChange(v: PriceChangeFormValues): string | null {
    const value = num(v.value);
    if (!Number.isFinite(value) || value <= 0) return "مقدار تغییر معتبر نیست";
    if (v.mode === "percent") {
        if (v.direction === "down" && value > 90) return "کاهش بیش از ۹۰٪ مجاز نیست";
        if (v.direction === "up" && value > 500) return "افزایش بیش از ۵۰۰٪ مجاز نیست";
    } else if (!isWhole(value)) {
        return "مقدار باید عدد صحیح و معتبر باشد";
    }

    if (v.useRange) {
        const min = num(v.min);
        const max = num(v.max);
        if (!isWhole(min) || !isWhole(max)) return "بازه قیمتی معتبر نیست";
        if (min === 0 && max === 0) return "حداقل یکی از دو سقف بازه را وارد کنید";
        if (min > 0 && max > 0 && min > max) return "حداقل قیمت نباید از حداکثر بیشتر باشد";
    }
    return null;
}

export function buildPriceChangeReq(v: PriceChangeFormValues): PriceChangeReq {
    const value = num(v.value);
    return {
        mode: v.mode,
        value: v.direction === "up" ? value : -value,
        min_price: v.useRange ? num(v.min) : 0,
        max_price: v.useRange ? num(v.max) : 0,
    };
}

// Human readable summary for the confirmation step
export function describePriceChange(v: PriceChangeFormValues): string {
    const fa = (n: number) => n.toLocaleString("fa-IR");
    const action = v.direction === "up" ? "افزایش" : "کاهش";
    const amount = v.mode === "percent" ? `${fa(num(v.value))}٪` : `${fa(num(v.value))} تومان`;

    let scope = "همه محصولات";
    if (v.useRange) {
        const min = num(v.min);
        const max = num(v.max);
        scope = "محصولات با قیمت " + [
            min > 0 && `از ${fa(min)}`,
            max > 0 && `تا ${fa(max)} تومان`,
        ].filter(Boolean).join(" ");
    }
    return `${action} ${amount} برای ${scope}`;
}