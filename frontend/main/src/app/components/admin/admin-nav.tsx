"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_HOME, ADMIN_SECTIONS } from "@/app/lib/admin-nav";
import { cn } from "@/app/lib/utils";

const LINKS = [ADMIN_HOME, ...ADMIN_SECTIONS];

export function AdminNav() {
    const pathname = usePathname();
    if (pathname === "/admin/login" || pathname === "/admin/forgot-password") return null;

    return (
        <nav className="max-w-5xl mx-auto px-3">
            <div className="flex gap-1 overflow-x-auto p-2 bg-white rounded-2xl border border-gray-100 shadow-sm">
                {LINKS.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-colors",
                                isActive ? "bg-[rgb(217,47,74)] text-white" : "text-gray-600 hover:bg-gray-100"
                            )}
                        >
                            <Icon className="w-4 h-4" />
                            {label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}