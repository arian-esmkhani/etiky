import { ContentDto } from "@/app/types/data-type";
import { ArticleSection } from "./article-section";

export function ArticleContent({ sections }: { sections: ContentDto[] | null }) {
    const sorted = [...(sections ?? [])].sort((a, b) => a.order - b.order);
    if (sorted.length === 0) return null;

    return (
        <div className="space-y-6 sm:space-y-8">
            {sorted.map((section, i) => (
                <ArticleSection key={`${section.order}-${i}`} section={section} />
            ))}
        </div>
    );
}