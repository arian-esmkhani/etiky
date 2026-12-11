import type { Metadata } from "next";
import { ArticleDto } from "../types/data-type";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "ای تی کی";

export interface BreadcrumbItem {
    name: string;
    href: string;
}

export const safeDecode = (value: string): string => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

export const articlePath = (slug: string) => `/articles/${encodeURIComponent(slug)}`;

const isAbsolute = (path: string) => /^https?:\/\//.test(path);

export const toAbsolute = (path: string) =>
    isAbsolute(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

// Storage paths (/images/...) are served by backend under /api
export const mediaSrc = (path: string) => (isAbsolute(path) ? path : `/api${path}`);

const absoluteImage = (path?: string) => (path ? toAbsolute(mediaSrc(path)) : undefined);

export const getCanonical = (a: ArticleDto) =>
    a.canonical_mode === "custom" && a.canonical_url
        ? toAbsolute(a.canonical_url)
        : toAbsolute(articlePath(a.slug));

export function getBreadcrumbItems(a: ArticleDto): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [{ name: "خانه", href: "/" }];
    if (a.breadcrumb_parent && a.breadcrumb_url) {
        items.push({ name: a.breadcrumb_parent, href: a.breadcrumb_url });
    }
    items.push({ name: a.breadcrumb_title || a.title, href: articlePath(a.slug) });
    return items;
}

export function buildArticleMetadata(a: ArticleDto): Metadata {
    const canonical = getCanonical(a);
    const image = absoluteImage(a.img_url);
    const title = a.meta_title || a.title;
    const description = a.meta_description || a.description;

    return {
        title,
        description,
        keywords: a.tags,
        robots: a.meta_robots || "index, follow",
        alternates: { canonical },
        openGraph: {
            type: "article",
            url: canonical,
            title,
            description,
            siteName: SITE_NAME,
            locale: "fa_IR",
            publishedTime: a.published_at,
            modifiedTime: a.updated_at,
            tags: a.tags,
            images: image ? [{ url: image, alt: a.title }] : undefined,
        },
        twitter: {
            card: image ? "summary_large_image" : "summary",
            title,
            description,
            images: image ? [image] : undefined,
        },
    };
}

export function buildArticleJsonLd(a: ArticleDto) {
    const image = absoluteImage(a.img_url);
    return {
        "@context": "https://schema.org",
        "@type": a.schema_type || "Article",
        headline: a.meta_title || a.title,
        description: a.meta_description || a.description,
        image: image ? [image] : undefined,
        datePublished: a.published_at,
        dateModified: a.updated_at ?? a.published_at,
        keywords: a.tags?.join("، "),
        mainEntityOfPage: { "@type": "WebPage", "@id": getCanonical(a) },
        publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            logo: { "@type": "ImageObject", url: toAbsolute("/etiky.svg") },
        },
    };
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            item: toAbsolute(item.href),
        })),
    };
}