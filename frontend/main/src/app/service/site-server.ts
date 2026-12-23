import { cache } from "react";
import { connection } from "next/server";
import { SiteContent } from "../lib/site";

const API_URL = process.env.API_INTERNAL_URL ?? "http://localhost:5002";
const FALLBACK: SiteContent = { banner: { text: "", link: "" }, slides: [] };

// Fresh on every page load, shared between layout and page
export const getSiteContent = cache(async (): Promise<SiteContent> => {
    await connection(); // never prerender at build time
    try {
        const res = await fetch(`${API_URL}/api/site`, { cache: "no-store", signal: AbortSignal.timeout(2000) });
        if (res.ok) return await res.json();
    } catch {
        // the site must render even if the backend is down
    }
    return FALLBACK;
});