import { ArticleContentReq, ArticleDto, ArticleReq, ArticleStatus } from "../types/data-type";
import { SelectOption } from "../ui/select-lable";
import { isSafeHref } from "./utils";

export const META_TITLE_MAX = 70;
export const META_DESCRIPTION_MAX = 160; // Recommended length for search snippets
const ARTICLE_TITLE_MAX = 200;
const SLUG_REGEX = /^[\p{L}\p{N}\-_\u200C]{1,200}$/u;

const toOptions = (values: string[]): SelectOption[] => values.map((v) => ({ value: v, label: v }));

export const STATUS_OPTIONS: SelectOption[] = [
    { value: "draft", label: "پیش‌نویس" },
    { value: "published", label: "منتشر شده" },
];
export const CANONICAL_OPTIONS: SelectOption[] = [
    { value: "self", label: "آدرس خود مقاله" },
    { value: "custom", label: "آدرس سفارشی" },
];
export const ROBOTS_OPTIONS = toOptions(["index, follow", "noindex, follow", "index, nofollow", "noindex, nofollow"]);
export const SCHEMA_OPTIONS = toOptions(["Article", "BlogPosting", "NewsArticle"]);
export const TITLE_TAG_OPTIONS = toOptions(["h2", "h3", "h4"]);
export const PARAGRAPH_TAG_OPTIONS: SelectOption[] = [
    ...toOptions(["p", "blockquote", "span", "strong", "em", "mark", "code"]),
    { value: "a", label: "a" },
];

export interface ParagraphForm {
    key: string;
    text: string;
    tag: string;
    new_line: boolean;
    link: string;
}

export interface SectionForm {
    key: string;
    title: string;
    title_tag: string;
    img_url: string;
    paragraphs: ParagraphForm[];
}

export interface ArticleFormValues {
    title: string;
    description: string;
    status: ArticleStatus;
    img_url: string;
    video_url: string;
    tags: string;
    slug: string;
    meta_title: string;
    meta_description: string;
    meta_robots: string;
    canonical_mode: string;
    canonical_url: string;
    breadcrumb_title: string;
    breadcrumb_parent: string;
    breadcrumb_url: string;
    schema_type: string;
    og_title: string;
    og_description: string;
    og_image: string;
    published_at: string; // datetime-local value
    sections: SectionForm[];
}

// Stable keys for editable lists
export const uid = () => Math.random().toString(36).slice(2, 10);

export const emptyParagraph = (): ParagraphForm => ({ key: uid(), text: "", tag: "p", new_line: true, link: "" });

export const emptySection = (): SectionForm => ({
    key: uid(), title: "", title_tag: "h2", img_url: "", paragraphs: [emptyParagraph()],
});

export const emptyArticleForm = (): ArticleFormValues => ({
    title: "", description: "", status: "draft", img_url: "", video_url: "", tags: "",
    slug: "", meta_title: "", meta_description: "", meta_robots: ROBOTS_OPTIONS[0].value,
    canonical_mode: "self", canonical_url: "",
    breadcrumb_title: "", breadcrumb_parent: "", breadcrumb_url: "",
    schema_type: SCHEMA_OPTIONS[0].value,
    og_title: "", og_description: "", og_image: "", published_at: "", sections: [],
});

const splitList = (value: string): string[] =>
    value.split(/[,،]/).map((s) => s.trim()).filter(Boolean);

const runeLength = (value: string) => [...value.trim()].length;

// ISO -> "YYYY-MM-DDTHH:mm" in local time for datetime-local inputs
const toLocalInput = (iso?: string): string => {
    if (!iso) return "";
    const date = new Date(iso);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export const slugify = (text: string): string =>
    text.trim().toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\p{L}\p{N}\-_\u200C]/gu, "")
        .replace(/-+/g, "-")
        .slice(0, 200);

export const articleToFormValues = (a: ArticleDto): ArticleFormValues => ({
    title: a.title,
    description: a.description,
    status: a.status === "published" ? "published" : "draft",
    img_url: a.img_url ?? "",
    video_url: a.video_url ?? "",
    tags: (a.tags ?? []).join("، "),
    slug: a.slug,
    meta_title: a.meta_title,
    meta_description: a.meta_description,
    meta_robots: a.meta_robots || ROBOTS_OPTIONS[0].value,
    canonical_mode: a.canonical_mode === "custom" ? "custom" : "self",
    canonical_url: a.canonical_url,
    breadcrumb_title: a.breadcrumb_title,
    breadcrumb_parent: a.breadcrumb_parent,
    breadcrumb_url: a.breadcrumb_url,
    schema_type: a.schema_type || SCHEMA_OPTIONS[0].value,
    og_title: a.og_title ?? "",
    og_description: a.og_description ?? "",
    og_image: a.og_image ?? "",
    published_at: toLocalInput(a.published_at),
    sections: (a.content ?? []).map((c) => ({
        key: uid(),
        title: c.content_title,
        title_tag: c.title_tag || "h2",
        img_url: c.content_img_url ?? "",
                paragraphs: c.paragraph.map((text, i) => ({
            key: uid(),
            text,
            tag: c.paragraph_tag[i] ?? "p",
            new_line: c.new_line[i] ?? true,
            link: c.paragraph_link?.[i] ?? "",
        })),
    })),
});

export function validateArticleForm(v: ArticleFormValues): string | null {
    const titleLength = runeLength(v.title);
    const metaTitleLength = runeLength(v.meta_title);

    if (titleLength === 0 || titleLength > ARTICLE_TITLE_MAX) return "عنوان مقاله الزامی است (حداکثر ۲۰۰ کاراکتر)";
    if (!SLUG_REGEX.test(v.slug.trim())) return "اسلاگ معتبر نیست (فقط حروف، اعداد، - و _)";
    if (metaTitleLength === 0 || metaTitleLength > META_TITLE_MAX) return "متا تایتل الزامی و حداکثر ۷۰ کاراکتر است";
    if (!v.meta_description.trim()) return "متا دیسکریپشن الزامی است";
    if (v.canonical_mode === "custom" && !v.canonical_url.trim()) return "آدرس canonical را وارد کنید";
    if (v.sections.some((s) => !s.title.trim())) return "عنوان همه بخش‌ها الزامی است";
    const badLink = v.sections.some((s) =>
        s.paragraphs.some((p) => p.tag === "a" && p.text.trim() && !isSafeHref(p.link.trim())));
    if (badLink) return "لینک پاراگراف معتبر نیست (باید با / یا https:// شروع شود)";
    return null;
}

const toContentReq = (s: SectionForm): ArticleContentReq => {
    const paragraphs = s.paragraphs.filter((p) => p.text.trim());
    return {
        title: s.title.trim(),
        title_tag: s.title_tag,
        img_url: s.img_url,
        paragraph: paragraphs.map((p) => p.text.trim()),
        paragraph_tag: paragraphs.map((p) => p.tag),
        new_line: paragraphs.map((p) => p.new_line),
        paragraph_link: paragraphs.map((p) => (p.tag === "a" ? p.link.trim() : "")),
    };
};

export function buildArticleReq(v: ArticleFormValues): ArticleReq {
    return {
        title: v.title.trim(),
        description: v.description.trim(),
        status: v.status,
        img_url: v.img_url,
        video_url: v.video_url.trim(),
        tags: splitList(v.tags),
        slug: v.slug.trim(),
        meta_title: v.meta_title.trim(),
        meta_description: v.meta_description.trim(),
        meta_robots: v.meta_robots,
        canonical_mode: v.canonical_mode,
        canonical_url: v.canonical_mode === "custom" ? v.canonical_url.trim() : "",
        breadcrumb_title: v.breadcrumb_title.trim(),
        breadcrumb_parent: v.breadcrumb_parent.trim(),
        breadcrumb_url: v.breadcrumb_url.trim(),
        schema_type: v.schema_type,
        og_title: v.og_title.trim(),
        og_description: v.og_description.trim(),
        og_image: v.og_image,
        published_at: v.published_at ? new Date(v.published_at).toISOString() : undefined,
        contents: v.sections.map(toContentReq),
    };
}