import { User } from "lucide-react";
import { Review } from "@/app/types/data-type";

export function ReviewCard({ review }: { review: Review }) {
    return (
        <article className="h-full flex flex-col gap-3 p-4 rounded-2xl border border-gray-200">
            <header className="flex items-center gap-2">
                <span className="size-9 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center">
                    <User className="size-4" />
                </span>
                <span dir="ltr" className="text-sm font-bold text-gray-800">{review.author}</span>
            </header>
            <p className="text-sm leading-7 text-gray-600 whitespace-pre-line max-h-44 overflow-y-auto">
                {review.body}
            </p>
            <time className="mt-auto text-xs text-gray-400">
                {new Date(review.created_at).toLocaleDateString("fa-IR")}
            </time>
        </article>
    );
}