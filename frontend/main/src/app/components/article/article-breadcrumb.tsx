import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { BreadcrumbItem } from "@/app/lib/article-seo";

export function ArticleBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
    return (
        <nav aria-label="breadcrumb" className="text-xs sm:text-sm text-gray-500">
            <ol className="flex items-center flex-wrap gap-1">
                {items.map((item, i) => {
                    const isLast = i === items.length - 1;
                    return (
                        <li key={item.href} className="flex items-center gap-1">
                            {isLast ? (
                                <span aria-current="page" className="text-gray-800 line-clamp-1">
                                    {item.name}
                                </span>
                            ) : (
                                <Link href={item.href} className="hover:text-[rgb(217,47,74)] transition-colors">
                                    {item.name}
                                </Link>
                            )}
                            {!isLast && <ChevronLeft className="w-3.5 h-3.5 text-gray-400" />}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}