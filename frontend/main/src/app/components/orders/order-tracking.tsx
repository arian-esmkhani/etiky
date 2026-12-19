import { MAHEX_NAME, MAHEX_TRACKING_URL } from "@/app/lib/order";

export function OrderTracking({ code }: { code: string }) {
    return (
        <div className="rounded-xl bg-gray-50 p-3 space-y-1.5 text-xs sm:text-sm text-gray-700">
            <p>
                کد رهگیری {MAHEX_NAME}:{" "}
                <span dir="ltr" className="font-bold text-gray-900 select-all">{code}</span>
            </p>
            <a
                href={MAHEX_TRACKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[rgb(217,47,74)] hover:text-[rgb(250,91,117)] transition-colors"
            >
                پیگیری مرسوله در سایت {MAHEX_NAME} (<span dir="ltr">mahex.com/tracking</span>)
            </a>
        </div>
    );
}