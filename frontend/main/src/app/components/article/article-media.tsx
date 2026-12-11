import Image from "next/image";
import { mediaSrc } from "@/app/lib/article-seo";

interface ArticleMediaProps {
    title: string;
    imgUrl?: string;
    videoUrl?: string;
}

// Video takes priority; cover image becomes its poster
export function ArticleMedia({ title, imgUrl, videoUrl }: ArticleMediaProps) {
    if (videoUrl) {
        return (
            <video
                src={mediaSrc(videoUrl)}
                poster={imgUrl ? mediaSrc(imgUrl) : undefined}
                controls
                preload="metadata"
                className="w-full rounded-2xl bg-black"
            />
        );
    }

    if (!imgUrl) return null;

    return (
        <figure className="relative w-full aspect-video bg-gray-50 rounded-2xl overflow-hidden">
            <Image
                src={mediaSrc(imgUrl)}
                alt={title}
                fill
                priority
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-cover"
            />
        </figure>
    );
}