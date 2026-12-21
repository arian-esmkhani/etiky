"use client"

import { useState } from "react";
import { AppInput } from "@/app/ui/inpute-lable";
import { FormField } from "@/app/ui/form-field";
import { cn } from "@/app/lib/utils";
import { DatePreset, presetRange } from "@/app/lib/order";

interface OrderDateFilterProps {
    from: string;
    to: string;
    onChange: (from: string, to: string) => void;
}

const PRESETS: { key: DatePreset; label: string }[] = [
    { key: "all", label: "همه تاریخ‌ها" },
    { key: "today", label: "امروز" },
    { key: "week", label: "۷ روز اخیر" },
];

const chip = "px-3 py-1.5 rounded-full text-xs font-medium transition-colors";

export function OrderDateFilter({ from, to, onChange }: OrderDateFilterProps) {
    const [custom, setCustom] = useState(false);

    const matches = (key: DatePreset) => {
        const r = presetRange(key);
        return r.from === from && r.to === to;
    };

    // Keeps the range valid: the other side follows when they would cross
    const changeFrom = (v: string) => onChange(v, to && v > to ? v : to);
    const changeTo = (v: string) => onChange(from && v && v < from ? v : from, v);

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                {PRESETS.map(({ key, label }) => (
                    <button
                        key={key}
                        onClick={() => { setCustom(false); const r = presetRange(key); onChange(r.from, r.to); }}
                        className={cn(chip, !custom && matches(key)
                            ? "bg-[rgb(217,47,74)] text-white" : "bg-white text-gray-600 hover:bg-gray-200")}
                    >
                        {label}
                    </button>
                ))}
                <button
                    onClick={() => setCustom(true)}
                    className={cn(chip, custom || (!matches("all") && !matches("today") && !matches("week"))
                        ? "bg-[rgb(217,47,74)] text-white" : "bg-white text-gray-600 hover:bg-gray-200")}
                >
                    بازه دلخواه
                </button>
            </div>

            {(custom || (!matches("all") && !matches("today") && !matches("week"))) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                    <FormField label="از تاریخ">
                        <AppInput className="w-full" type="date" value={from} onChange={changeFrom} />
                    </FormField>
                    <FormField label="تا تاریخ">
                        <AppInput className="w-full" type="date" value={to} onChange={changeTo} />
                    </FormField>
                </div>
            )}
        </div>
    );
}