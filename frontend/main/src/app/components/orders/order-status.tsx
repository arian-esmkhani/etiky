import { cn } from "@/app/lib/utils";
import { STATUS_LABELS, STATUS_STEPS } from "@/app/lib/order";
import { OrderStatus } from "@/app/types/data-type";

export function OrderStatusBar({ status }: { status: OrderStatus }) {
    if (status === "failed") {
        return (
            <span className="inline-block text-xs px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium">
                {STATUS_LABELS.failed}
            </span>
        );
    }

    const current = STATUS_STEPS.indexOf(status);

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-1">
                {STATUS_STEPS.map((step, i) => (
                    <div
                        key={step}
                        className={cn(
                            "h-1.5 flex-1 rounded-full transition-colors",
                            i <= current ? "bg-[rgb(217,47,74)]" : "bg-gray-200"
                        )}
                    />
                ))}
            </div>
            <p className="text-xs sm:text-sm font-medium text-[rgb(217,47,74)]">{STATUS_LABELS[status]}</p>
        </div>
    );
}