import { cache } from "react";
import { ArticleDto } from "../types/data-type";

// Server-side only: relative /api rewrites are not available during SSR
const API_URL = process.env.API_INTERNAL_URL ?? "http://localhost:5002";
const REVALIDATE_SECONDS = 600;

/**
 * Fetches an article by slug on the server (ISR cached).
 * Wrapped in React cache so generateMetadata and the page share one request.
 */
export const getArticleBySlug = cache(async (slug: string): Promise<ArticleDto | null> => {
    const res = await fetch(
        `${API_URL}/api/finder/articles/slug/${encodeURIComponent(slug)}`,
        { next: { revalidate: REVALIDATE_SECONDS } }
    );

    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) throw new Error(`Failed to fetch article: ${res.status}`);

    return res.json();
});