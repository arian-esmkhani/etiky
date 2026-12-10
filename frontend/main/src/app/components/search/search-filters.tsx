"use client";

import PriceRangeSlider from "@/app/ui/price-range-slider";
import SingleChipFilter from "@/app/ui/single-chip-filter";

const PRICE_MAX = 96000000;
const PRICE_STEP = 100000;
const TAGS = ["ست", "کلیبس", "استیل", "کش مو", "هدیه", "رولکس"];

export type PriceRange = { min: number; max: number } | null;

interface SearchFiltersProps {
    onTagSelect: (tag: string | null) => void;
    onPriceChange: (range: PriceRange) => void;
}

export function SearchFilters({ onTagSelect, onPriceChange }: SearchFiltersProps) {
    return (
        <aside className="z-3 mb-1 backdrop-blur-lg shrink-0 sticky top-22 sm:top-28 md:top-39
        flex flex-row lg:order-last lg:block lg:w-64 lg:mt-25 lg:top-52 lg:self-start lg:space-y-4">
            <PriceRangeSlider
                min={0}
                max={PRICE_MAX}
                step={PRICE_STEP}
                onRangeChange={(v) =>
                    onPriceChange(v.min === 0 && v.max === PRICE_MAX ? null : v)
                }
            />
            <SingleChipFilter
                title="فیلتر بر اساس تگ ها"
                options={TAGS}
                onSelect={onTagSelect}
            />
        </aside>
    );
}