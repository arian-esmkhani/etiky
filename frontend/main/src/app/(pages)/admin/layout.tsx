import { AdminNav } from "@/app/components/admin/admin-nav";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <div dir="rtl" className="pt-3 space-y-4">
            <div className="print:hidden">
                <AdminNav />
            </div>
            {children}
        </div>
    );
}