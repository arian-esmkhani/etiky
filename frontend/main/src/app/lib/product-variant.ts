import { ProductVariant } from "../types/data-type";
import { SelectOption } from "../ui/select-lable";

export const VARIANT_LABELS: Record<ProductVariant, string> = {
    women: "زنانه",
    men: "مردانه",
    set: "ست",
};

export const VARIANT_OPTIONS: SelectOption[] = [
    { value: "", label: "بدون نسخه" },
    ...Object.entries(VARIANT_LABELS).map(([value, label]) => ({ value, label })),
];