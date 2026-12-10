"use client"

import React, { useState } from "react";
import { Range, getTrackBackground } from "react-range";
import { RotateCcw } from "lucide-react";
import { TomanIcon } from "./toman";

const PRIMARY = "rgb(217,47,74)";

interface PriceRangeSliderProps {
    min?: number;
    max?: number;
    step?: number;
    onRangeChange?: (values: { min: number; max: number }) => void;
}

function PriceBadge({ value }: { value: number }) {
    return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-50 rounded-lg
        text-xs md:text-sm text-gray-700">
            {value.toLocaleString('fa-IR')}
            <TomanIcon className="w-3 h-3 text-gray-500" />
        </span>
    );
}

/**
 * Dual-thumb price slider.
 * Local state updates while dragging; parent is notified only on release
 * (onFinalChange), so there are no extra fetches and no jumping.
 */
const PriceRangeSlider: React.FC<PriceRangeSliderProps> = ({
    min = 0,
    max = 1000,
    step = 10,
    onRangeChange,
}) => {
    const [values, setValues] = useState<[number, number]>([min, max]);
    const isChanged = values[0] !== min || values[1] !== max;

    const handleReset = () => {
        setValues([min, max]);
        onRangeChange?.({ min, max });
    };

    return (
        <div className="w-full max-w-md mx-auto p-4 bg-white/35 lg:bg-white backdrop-blur-sm
        rounded-2xl shadow-sm border border-gray-100/50">
            <div className="flex items-center justify-between mb-5">
                <span className="text-xs md:text-sm font-medium text-gray-500">بازه قیمت</span>
                {isChanged && (
                    <button
                        type="button"
                        onClick={handleReset}
                        className="flex items-center gap-1 text-xs text-[rgb(217,47,74)]
                        hover:text-[rgb(250,91,117)] transition-colors"
                    >
                        <RotateCcw className="w-3 h-3" />
                        حذف فیلتر
                    </button>
                )}
            </div>

            <div className="px-2.5">
                <Range
                    values={values}
                    step={step}
                    min={min}
                    max={max}
                    onChange={(v) => setValues(v as [number, number])}
                    onFinalChange={(v) => onRangeChange?.({ min: v[0], max: v[1] })}
                    renderTrack={({ props, children }) => (
                        <div
                            {...props}
                            style={{
                                ...props.style,
                                height: "6px",
                                width: "100%",
                                borderRadius: "4px",
                                touchAction: "none",
                                background: getTrackBackground({
                                    values,
                                    colors: ["#e5e7eb", PRIMARY, "#e5e7eb"],
                                    min,
                                    max,
                                }),
                            }}
                        >
                            {children}
                        </div>
                    )}
                    renderThumb={({ props, isDragged }) => (
                        <div
                            {...props}
                            style={{
                                ...props.style,
                                height: "22px",
                                width: "22px",
                                borderRadius: "50%",
                                background: "#fff",
                                border: `2px solid ${PRIMARY}`,
                                boxShadow: isDragged ? "0 0 0 6px rgba(217,47,74,0.15)" : "none",
                                touchAction: "none",
                                outline: "none",
                                transition: "box-shadow 0.15s ease",
                            }}
                        />
                    )}
                />
            </div>

            <div className="flex items-center justify-between mt-5">
                <PriceBadge value={values[0]} />
                <span className="text-gray-300">—</span>
                <PriceBadge value={values[1]} />
            </div>
        </div>
    );
};

export default PriceRangeSlider;