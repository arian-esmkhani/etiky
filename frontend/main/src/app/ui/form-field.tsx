import { ReactNode } from "react";
import { cn } from "../lib/utils";

interface FormFieldProps {
    label: string;
    hint?: string;
    className?: string;
    children: ReactNode;
}

export function FormField({ label, hint, className, children }: FormFieldProps) {
    return (
        <div className={cn("flex flex-col gap-1", className)}>
            <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-sm/5 font-light">{label}</span>
                {hint && <span className="text-xs text-gray-400">{hint}</span>}
            </div>
            {children}
        </div>
    );
}