"use client"

import useEmblaCarousel from "embla-carousel-react";
import { NavButton } from "@/app/ui/nav-button";
import { ProductReviews } from "@/app/types/data-type";
import { ReviewCard } from "./review-card";
import { ReviewSummaryCard } from "./review-summary-card";

const SLIDE = "shrink-0 basis-[80%] sm:basis-80 pl-3";

export function ReviewSlider({ summary, reviews }: ProductReviews) {
    const [ref, api] = useEmblaCarousel({ direction: "rtl", align: "start", dragFree: true });

    return (
        <div className="relative">
            <div ref={ref} dir="rtl" className="overflow-hidden">
                <div className="flex">
                    {summary && <div className={SLIDE}><ReviewSummaryCard text={summary} /></div>}
                    {(reviews ?? []).map((r) => (
                        <div key={r.id} className={SLIDE}><ReviewCard review={r} /></div>
                    ))}
                </div>
            </div>
            <div className="hidden sm:block">
                <NavButton variant="right" className="absolute top-1/2 -translate-y-1/2 right-1"
                    onClick={() => api?.scrollPrev()} />
                <NavButton variant="left" className="absolute top-1/2 -translate-y-1/2 left-1"
                    onClick={() => api?.scrollNext()} />
            </div>
        </div>
    );
}