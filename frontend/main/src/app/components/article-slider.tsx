'use client'

import { ReactNode, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { InfiniteSlider } from "../ui/carousel";
import { useSlider } from "../hooks/use-slider";
import { ArticlePreviewDto } from "../types/data-type";
import { articlePath } from "../lib/article-seo";

interface ArticleSliderProps {
    title: string;
    tag?: string; // empty = newest articles
    intro?: ReactNode; // rendered above the slider, only when there are articles
}

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });

export function ArticleSlider({ title, tag = "", intro }: ArticleSliderProps) {
    const [articles, setArticles] = useState<ArticlePreviewDto[]>([]);
    const { getArticles } = useSlider();
    const router = useRouter();

    useEffect(() => {
        let active = true;
        getArticles(tag).then((data) => { if (active && data) setArticles(data); });
        return () => { active = false; };
    }, [getArticles, tag]);

    const items = useMemo(() => articles.map((a) => ({
        imgSrc: `/api${a.img_url}`,
        imgAlt: a.title,
        title: a.title,
        variant: "magical" as const,
        lazyLoad: true,
        size: "lg" as const,
        onClick: () => router.push(articlePath(a.slug)),
        children: (
            <div className="space-y-0.5 text-center">
                <span className="block text-[11px] sm:text-xs font-normal text-gray-400">
                    {formatDate(a.published_at)}
                </span>
                <span className="block text-xs font-medium text-[rgb(217,47,74)]">مطالعه مقاله</span>
            </div>
        ),
    })), [articles, router]);

    if (items.length === 0) return null;

    return (
        <>
            {intro}
            <section className="py-6 sm:py-8 max-w-7xl mx-auto">
                <div className="bg-white rounded-3xl border border-gray-100/80 p-6">
                    <h3 className="text-right text-lg sm:text-xl text-[rgb(217,47,74)]">{title}</h3>
                    <div className="mt-6 relative hidden sm:block">
                        <InfiniteSlider items={items} align="end" />
                    </div>
                    <div className="mt-6 relative sm:hidden">
                        <InfiniteSlider items={items} align="end" showNavigation={false} />
                    </div>
                </div>
            </section>
        </>
    );
}