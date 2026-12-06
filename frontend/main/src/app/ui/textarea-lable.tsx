"use client"

import { cn } from "../lib/utils";

export interface TextareaProps {
    className?: string
    placeholder?: string
    value?: string;
    onChange?: (value: string) => void;
    name?: string;
    rows?: number;
}

export function AppTextarea({
    className,
    placeholder = ' ...',
    value,
    onChange,
    name,
    rows = 4,
    }: TextareaProps) {
    return (
            <div className={cn("w-50 sm:w-65", className)}>
            <textarea
                name={name}
                rows={rows}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                placeholder={placeholder}
                className="p-2 px-3 bg-amber-200/43 rounded-2xl w-full border-2 resize-none
                    border-amber-200 text-sm text-gray-800
                    focus:outline-none focus:border-amber-50/80
                    dark:bg-gray-600/50 dark:border-gray-900/80 dark:focus:bg-gray-600/90
                    dark:focus:border-gray-900
                    transition-all duration-200"/>
            </div>
        );
}