import { CalendarDays, Eye, RefreshCw } from "lucide-react";
import { ArticleDto } from "@/app/types/data-type";

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });

function MetaItem({ icon: Icon, children }: { icon: typeof Eye; children: React.ReactNode }) {
    return (
        <span className="flex items-center gap-1.5">
            <Icon className="w-4 h-4 text-[rgb(217,47,74)]" />
            {children}
        </span>
    );
}

export function ArticleHeader({ article }: { article: ArticleDto }) {
    const { title, description, tags, published_at, updated_at, views_count } = article;

    return (
        <header className="space-y-4">
            {(tags ?? []).length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                    {tags!.map((tag) => (
                        <span key={tag} className="text-xs bg-[rgb(217,47,74)]/10 text-[rgb(217,47,74)]
                        px-3 py-1 rounded-full font-medium">
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-snug">
                {title}
            </h1>

            {description && (
                <p className="text-sm sm:text-base leading-7 sm:leading-8 text-gray-600">{description}</p>
            )}

            <div className="flex items-center gap-4 flex-wrap text-xs sm:text-sm text-gray-500
            border-b border-gray-100 pb-4">
                {published_at && (
                    <MetaItem icon={CalendarDays}>
                        <time dateTime={published_at}>{formatDate(published_at)}</time>
                    </MetaItem>
                )}
                {updated_at && (
                    <MetaItem icon={RefreshCw}>
                        بروزرسانی: <time dateTime={updated_at}>{formatDate(updated_at)}</time>
                    </MetaItem>
                )}
                <MetaItem icon={Eye}>{views_count.toLocaleString("fa-IR")} بازدید</MetaItem>
            </div>
        </header>
    );
}