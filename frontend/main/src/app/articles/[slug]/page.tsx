import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/app/service/article-server";
import {
    buildArticleJsonLd,
    buildArticleMetadata,
    buildBreadcrumbJsonLd,
    getBreadcrumbItems,
    safeDecode,
} from "@/app/lib/article-seo";
import { JsonLd } from "@/app/ui/json-ld";
import { ArticleBreadcrumb } from "@/app/components/article/article-breadcrumb";
import { ArticleHeader } from "@/app/components/article/article-header";
import { ArticleMedia } from "@/app/components/article/article-media";
import { ArticleContent } from "@/app/components/article/article-content";

interface PageProps {
    params: Promise<{ slug: string }>;
}

// Shared loader: drafts and missing articles return a real 404
async function loadArticle(params: PageProps["params"]) {
    const { slug } = await params;
    const article = await getArticleBySlug(safeDecode(slug));
    if (!article || article.status === "draft") notFound();
    return article;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    return buildArticleMetadata(await loadArticle(params));
}

export default async function ArticlePage({ params }: PageProps) {
    const article = await loadArticle(params);
    const breadcrumb = getBreadcrumbItems(article);

    return (
        <article dir="rtl" className="px-2 sm:px-4 pt-3 sm:pt-6 pb-28 md:pb-10">
            <JsonLd data={buildArticleJsonLd(article)} />
            <JsonLd data={buildBreadcrumbJsonLd(breadcrumb)} />

            <div className="max-w-3xl mx-auto bg-white rounded-2xl sm:rounded-3xl shadow-xl
            shadow-[rgb(207,192,194)]/50 border border-gray-100 p-4 sm:p-8 lg:p-10 space-y-6">
                <ArticleBreadcrumb items={breadcrumb} />
                <ArticleHeader article={article} />
                <ArticleMedia title={article.title} imgUrl={article.img_url} videoUrl={article.video_url} />
                <ArticleContent sections={article.content} />
            </div>
        </article>
    );
}