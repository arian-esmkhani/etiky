'use client'

import { useRouter } from "next/navigation";
import { InfiniteSlider } from "../../ui/carousel";
import { Slide, siteImage } from "../../lib/site";

export function HeroSlider({ slides }: { slides: Slide[] }) {
    const router = useRouter();
    if (slides.length === 0) return null;

    const items = slides.map((slide, i) => ({
        imgSrc: siteImage(slide.image),
        size: "xl" as const,
        lazyLoad: i !== 0, // first slide is visible immediately
        onClick: () => router.push(slide.link),
    }));

    return (
        <InfiniteSlider
            items={items}
            showNavigation={false}
            dragFree={false}
            loop
            autoplay
            align="center"
            showDots
            dotsPosition="inside"
        />
    )
}