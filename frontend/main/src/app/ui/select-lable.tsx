"use client"

import { cn } from "../lib/utils";

export interface SelectOption {
    value: string;
    label: string;
}

export interface SelectProps {
    className?: string;
    value: string;
    options: SelectOption[];
    onChange?: (value: string) => void;
    name?: string;
}

export function AppSelect({ className, value, options, onChange, name }: SelectProps) {
    return (
        <div className={cn("w-50 sm:w-65", className)}>
            <select
                name={name}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                className="p-1 px-2 bg-amber-200/43 rounded-3xl w-full border-2
                    border-amber-200 text-sm text-gray-800
                    focus:outline-none focus:border-amber-50/80 transition-all duration-200"
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
        </div>
    );
}