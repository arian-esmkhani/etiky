import { createElement, HTMLAttributes, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ContentDto } from "@/app/types/data-type";
import { mediaSrc } from "@/app/lib/article-seo";
import { cn, isSafeHref } from "@/app/lib/utils";

// h1 is reserved for the article title
const TITLE_STYLES = {
    h2: "text-lg sm:text-2xl",
    h3: "text-base sm:text-xl",
    h4: "text-base sm:text-lg",
} as const;

const BLOCK_STYLES = {
    p: "text-sm sm:text-base leading-7 sm:leading-8 text-gray-700",
    blockquote: "border-r-4 border-[rgb(217,47,74)] bg-[rgb(217,47,74)]/5 rounded-lg px-4 py-3 " +
        "text-sm sm:text-base leading-7 text-gray-700",
} as const;

const INLINE_STYLES = {
    span: "",
    strong: "font-bold text-gray-900",
    em: "italic",
    mark: "bg-[rgb(217,47,74)]/10 rounded px-1",
    code: "font-mono text-[0.9em] bg-gray-100 rounded px-1",
    a: "text-[rgb(217,47,74)] underline underline-offset-4 hover:text-[rgb(250,91,117)] transition-colors",
} as const;

type TitleTag = keyof typeof TITLE_STYLES;
type BlockTag = keyof typeof BLOCK_STYLES;
type InlineTag = keyof typeof INLINE_STYLES;

interface Segment {
    tag: InlineTag;
    text: string;
    href?: string;
}

interface Block {
    tag: BlockTag;
    segments: Segment[];
}

// Whitelist check: only known tags are rendered
const isKey = <T extends object>(obj: T, key: string): key is Extract<keyof T, string> =>
    Object.prototype.hasOwnProperty.call(obj, key);

/**
 * Groups paragraphs into blocks.
 * - Block tags (p, blockquote) always start a new block
 * - Inline tags with new_line === false join the previous block
 * - "a" with an unsafe/missing link falls back to plain text
*/
function buildBlocks({ paragraph, paragraph_tag, new_line, paragraph_link }: ContentDto): Block[] {
    const blocks: Block[] = [];

    (paragraph ?? []).forEach((text, i) => {
        if (!text?.trim()) return;
        const raw = (paragraph_tag?.[i] ?? "p").toLowerCase();

        if (isKey(BLOCK_STYLES, raw)) {
            blocks.push({ tag: raw, segments: [{ tag: "span", text }] });
            return;
        }

        const href = paragraph_link?.[i];
        const segment: Segment = raw === "a"
            ? (isSafeHref(href) ? { tag: "a", text, href } : { tag: "span", text })
            : { tag: isKey(INLINE_STYLES, raw) ? raw : "span", text };

        const last = blocks[blocks.length - 1];
        if (last && new_line?.[i] === false) last.segments.push(segment);
        else blocks.push({ tag: "p", segments: [segment] });
    });

    return blocks;
}

type AllowedTag = TitleTag | BlockTag | InlineTag;

// Static polymorphic element: tag comes from a whitelist, component identity stays stable
function Tag({ as, ...props }: { as: AllowedTag } & HTMLAttributes<HTMLElement>) {
    return createElement(as, props);
}

// Internal links use client navigation; external ones open in a new tab safely
function ArticleLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
    if (href.startsWith("/")) {
        return <Link href={href} className={className}>{children}</Link>;
    }
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    );
}

export function ArticleSection({ section }: { section: ContentDto }) {
    const rawTitle = (section.title_tag ?? "").toLowerCase();
    const titleTag: TitleTag = isKey(TITLE_STYLES, rawTitle) ? rawTitle : "h2";
    const blocks = buildBlocks(section);

    return (
        <section className="space-y-3 sm:space-y-4">
            {section.content_title && (
                <Tag as={titleTag} className={cn("font-bold text-gray-900 leading-snug pt-2", TITLE_STYLES[titleTag])}>
                    {section.content_title}
                </Tag>
            )}

            {blocks.map((block, i) => (
                <Tag key={i} as={block.tag} className={cn("whitespace-pre-line", BLOCK_STYLES[block.tag])}>
                    {block.segments.map((seg, j) => (
                        seg.tag === "a" && seg.href ? (
                            <span key={j}>
                                {j > 0 && " "}
                                <ArticleLink href={seg.href} className={INLINE_STYLES.a}>{seg.text}</ArticleLink>
                            </span>
                        ) : (
                            <Tag key={j} as={seg.tag} className={INLINE_STYLES[seg.tag]}>
                                {j > 0 && " "}{seg.text}
                            </Tag>
                        )
                    ))}
                </Tag>
            ))}

            {section.content_img_url && (
                <figure className="relative w-full aspect-video bg-gray-50 rounded-xl overflow-hidden">
                    <Image
                        src={mediaSrc(section.content_img_url)}
                        alt={section.content_title}
                        fill
                        loading="lazy"
                        sizes="(min-width: 768px) 768px, 100vw"
                        className="object-cover"
                    />
                </figure>
            )}
        </section>
    );
}