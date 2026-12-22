import { BookOpen } from "lucide-react";

const LINE = "h-px flex-1 from-transparent to-[rgb(217,47,74)]/40";
const DOT = "size-1.5 rotate-45 bg-[rgb(217,47,74)]/30";

// Pure CSS/SVG separator between products and articles (same diamond motif as the category hexagons)
export function ArticlesDivider() {
    return (
        <section dir="rtl" aria-labelledby="articles-divider-title"
            className="max-w-7xl mx-auto px-6 pt-10 sm:pt-14 text-center">
            <div dir="ltr" aria-hidden="true" className="flex items-center gap-3 sm:gap-5">
                <span className={`${LINE} bg-linear-to-r`} />
                <span className="flex items-center gap-2">
                    <span className={DOT} />
                    <span className="flex size-11 rotate-45 items-center justify-center rounded-xl border
                    border-[rgb(217,47,74)]/30 bg-white shadow-sm">
                        <BookOpen className="size-5 -rotate-45 text-[rgb(217,47,74)]" />
                    </span>
                    <span className={DOT} />
                </span>
                <span className={`${LINE} bg-linear-to-l`} />
            </div>
            <h2 id="articles-divider-title" className="mt-4 text-lg sm:text-xl font-bold text-gray-800">
                قبل از خرید بخوان، بهتر انتخاب کن
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
                راهنمای خرید و نکات استایل اکسسوری
            </p>
        </section>
    );
}