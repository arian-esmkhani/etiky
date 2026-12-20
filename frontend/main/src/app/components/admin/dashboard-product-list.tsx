import { ReactNode } from "react";

interface Row {
    id: number;
    name: string;
    value: ReactNode;
}

interface DashboardProductListProps {
    title: string;
    emptyText: string;
    rows: Row[];
}

export function DashboardProductList({ title, emptyText, rows }: DashboardProductListProps) {
    return (
        <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-sm sm:text-base font-bold text-gray-800 mb-2">{title}</h2>
            {rows.length === 0 ? (
                <p className="py-4 text-sm text-gray-500 text-center">{emptyText}</p>
            ) : (
                <ul>
                    {rows.map((r) => (
                        <li key={r.id} className="flex items-center justify-between gap-3 py-2 text-sm
                        border-b border-gray-100 last:border-0">
                            <span className="min-w-0 line-clamp-1 text-gray-700">{r.name}</span>
                            <span className="shrink-0 font-bold text-gray-900">{r.value}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}