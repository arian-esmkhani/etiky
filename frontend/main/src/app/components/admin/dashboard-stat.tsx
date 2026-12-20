import Link from "next/link";
import { ReactNode } from "react";
import { cn } from "@/app/lib/utils";

interface DashboardStatProps {
    label: string;
    children: ReactNode;
    hint?: string;
    href?: string;
    highlight?: boolean;
}

export function DashboardStat({ label, children, hint, href, highlight = false }: DashboardStatProps) {
    const body = (
        <div className={cn(
            "p-4 bg-white rounded-2xl border shadow-sm space-y-1 h-full transition-colors",
            highlight ? "border-[rgb(217,47,74)]" : "border-gray-100",
            href && "hover:border-[rgb(217,47,74)]"
        )}>
            <p className="text-xs sm:text-sm text-gray-500">{label}</p>
            <p className={cn(
                "flex items-center gap-1 text-xl sm:text-2xl font-extrabold",
                highlight ? "text-[rgb(217,47,74)]" : "text-gray-900"
            )}>
                {children}
            </p>
            {hint && <p className="text-xs text-gray-400">{hint}</p>}
        </div>
    );

    return href ? <Link href={href}>{body}</Link> : body;
}