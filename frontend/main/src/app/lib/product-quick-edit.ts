import { toEnglishDigits } from "./order";

export const QUICK_MAX_PRICE = 999_999_999;
export const QUICK_MAX_COUNT = 65535;

// Returns a whole number inside [min, max], or null when the text is not valid
export function parseQuickValue(text: string, min: number, max: number): number | null {
    const trimmed = text.trim();
    if (trimmed === "") return null;
    const n = Number(toEnglishDigits(trimmed));
    return Number.isInteger(n) && n >= min && n <= max ? n : null;
}