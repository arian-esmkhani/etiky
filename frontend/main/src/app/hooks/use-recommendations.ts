import { useEffect, useState } from "react";
import { productService } from "../service/product-service";
import { sliderService } from "../service/slider-service";
import { CATEGORIES } from "../lib/categories";
import { PreviewProductDto } from "../types/data-type";

const FALLBACK_TAG = "پیشنهادی";
const IGNORED_TAGS = [FALLBACK_TAG, "ترند"]; // marketing tags say nothing about similarity
const MAX_SOURCES = 3;
const MAX_TAGS = 3;
const MAX_ITEMS = 11;

interface Result {
    key: string;
    products: PreviewProductDto[];
    isFallback: boolean;
}

// Most repeated tags first, category tags before the rest
function rankTags(tags: string[]): string[] {
    const score = new Map<string, number>();
    for (const tag of tags) {
        if (IGNORED_TAGS.includes(tag)) continue;
        const weight = CATEGORIES.some((c) => c.title === tag) ? 10 : 1;
        score.set(tag, (score.get(tag) ?? 0) + weight);
    }
    return [...score].sort((a, b) => b[1] - a[1]).slice(0, MAX_TAGS).map(([tag]) => tag);
}

// Empty result is 204, which fails to parse: treat it as an empty list
const findByTag = (tag: string) =>
    sliderService.GetProductsByFilter({ mark: "", feature: "", tag }).catch(() => []);

async function recommend(ids: number[], knownTags: string[]) {
    let tags = knownTags;
    if (tags.length === 0 && ids.length > 0) {
        const sources = await Promise.all(
            ids.slice(0, MAX_SOURCES).map((id) => productService.GetProductByID(id).catch(() => null))
        );
        tags = sources.flatMap((p) => p?.tags ?? []);
    }

    const lists = await Promise.all(rankTags(tags).map(findByTag));
    const unique = new Map(
        lists.flat().filter((p) => !ids.includes(p.id)).map((p) => [p.id, p])
    );
    if (unique.size > 0) {
        return { products: [...unique.values()].slice(0, MAX_ITEMS), isFallback: false };
    }

    const fallback = await findByTag(FALLBACK_TAG);
    return { products: fallback.filter((p) => !ids.includes(p.id)), isFallback: true };
}

export function useRecommendations(ids: number[], tags: string[] = []) {
    const [result, setResult] = useState<Result | null>(null);
    const key = JSON.stringify([ids, tags]); // stable dependency for arrays

    useEffect(() => {
        let active = true;
        const [sourceIds, sourceTags] = JSON.parse(key) as [number[], string[]];
        recommend(sourceIds, sourceTags).then((res) => {
            if (active) setResult({ key, ...res });
        });
        return () => { active = false; };
    }, [key]);

    return result?.key === key ? result : null;
}