import Link from "next/link";
import { ADMIN_SECTIONS } from "@/app/lib/admin-nav";
import { DashboardOverview } from "../../components/admin/dashboard-overview";

export default function AdminDashboardPage() {
    return (
        <div className="max-w-5xl mx-auto px-3 space-y-6 pb-28 md:pb-8">
            <h1 className="text-3xl font-bold text-[rgb(217,47,74)]">داشبورد مدیریت</h1>
            <DashboardOverview />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {ADMIN_SECTIONS.map(({ href, label, description, icon: Icon }) => (
                    <Link
                        key={href}
                        href={href}
                        className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2
                        hover:border-[rgb(217,47,74)] transition-colors"
                    >
                        <Icon className="w-8 h-8 text-[rgb(217,47,74)]" />
                        <h2 className="text-lg font-bold text-gray-800">{label}</h2>
                        <p className="text-sm text-gray-500">{description}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}