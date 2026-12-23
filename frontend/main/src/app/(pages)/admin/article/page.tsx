'use client'

import { useEffect, useState } from "react";
import { useArticle } from "@/app/hooks/use-article";
import { useToast } from "@/app/ui/toast";
import { ArticleListRes, ArticleListState, ArticleReq } from "@/app/types/data-type";
import { ArticleFormValues, articleToFormValues } from "@/app/lib/article-form-data";
import { ArticleList } from "@/app/components/admin/article-list";
import { ArticleForm } from "@/app/components/admin/article-form";
import { ArticleRowActions } from "@/app/components/admin/article-row";

type Mode = 'list' | 'create' | 'edit';

interface ListQuery {
    page: number;
    q: string;
    state: ArticleListState;
}

export default function AdminArticlePage() {
    const {
        loading,
        listArticles,
        getArticle,
        createArticle,
        updateArticle,
        softDeleteArticle,
        restoreArticle,
        hardDeleteArticle,
        uploadImage,
    } = useArticle();
    const toast = useToast();
    const [mode, setMode] = useState<Mode>('list');
    const [editing, setEditing] = useState<{ id: number; values: ArticleFormValues } | null>(null);
    const [list, setList] = useState<ArticleListRes | null>(null);
    const [listError, setListError] = useState<string | null>(null);
    const [query, setQuery] = useState<ListQuery>({ page: 0, q: "", state: "" });

    // Refetch whenever query changes (a new object also forces a reload)
    useEffect(() => {
        let active = true;
        listArticles(query.page, query.q, query.state)
            .then((res) => {
                if (!active) return;
                setList(res);
                setListError(null);
            })
            .catch((err: Error) => {
                if (active) setListError(err.message);
            });
        return () => { active = false; };
    }, [listArticles, query]);

    const reload = () => setQuery((prev) => ({ ...prev }));

    // Runs a hook action and shows its error message as a toast
    const run = async <T,>(action: () => Promise<T>): Promise<T | null> => {
        try {
            return await action();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "خطای نامشخص");
            return null;
        }
    };

    const handleUpload = async (file: File): Promise<string | null> =>
        (await run(() => uploadImage(file)))?.path ?? null;

    const backToList = () => {
        setEditing(null);
        setMode('list');
        reload();
    };

    const handleCreate = async (req: ArticleReq) => {
        if (await run(() => createArticle(req))) {
            toast.success("مقاله با موفقیت ایجاد شد");
            backToList();
        }
    };

    const handleUpdate = async (req: ArticleReq) => {
        if (!editing) return;
        if (await run(() => updateArticle(editing.id, req))) {
            toast.success("مقاله با موفقیت ویرایش شد");
            backToList();
        }
    };

    const mutate = async (action: () => Promise<unknown>, message: string) => {
        if (await run(action)) {
            toast.success(message);
            reload();
        }
    };

    const actions: ArticleRowActions = {
        onEdit: async (id) => {
            const article = await run(() => getArticle(id));
            if (article) {
                setEditing({ id, values: articleToFormValues(article) });
                setMode('edit');
            }
        },
        onSoftDelete: (id) => mutate(() => softDeleteArticle(id), "مقاله به سطل منتقل شد"),
        onRestore: (id) => mutate(() => restoreArticle(id), "مقاله بازیابی شد"),
        onHardDelete: (id) => mutate(() => hardDeleteArticle(id), "مقاله برای همیشه حذف شد"),
    };

    return (
        <div className="max-w-5xl mx-auto px-3 lg:mt-2 space-y-6 pb-28 md:pb-8" dir="rtl">
            <div>
                <h1 className="text-3xl font-bold text-[rgb(217,47,74)] mb-2 text-right">
                    مدیریت مقالات
                </h1>
                <p className="text-gray-600 text-right">
                    ایجاد، ویرایش، انتشار، حذف و بازیابی مقالات
                </p>
            </div>

            {mode === 'list' && (
                <ArticleList
                    data={list}
                    error={listError}
                    loading={loading}
                    page={query.page}
                    state={query.state}
                    onSearch={(q) => setQuery((prev) => ({ ...prev, page: 0, q }))}
                    onStateChange={(state) => setQuery((prev) => ({ ...prev, page: 0, state }))}
                    onPageChange={(page) => setQuery((prev) => ({ ...prev, page }))}
                    onCreate={() => setMode('create')}
                    actions={actions}
                />
            )}

            {mode === 'create' && (
                <ArticleForm
                    mode="create"
                    loading={loading}
                    onSubmit={handleCreate}
                    onCancel={backToList}
                    onUpload={handleUpload}
                />
            )}

            {mode === 'edit' && editing && (
                <ArticleForm
                    key={editing.id}
                    mode="edit"
                    initialValues={editing.values}
                    loading={loading}
                    onSubmit={handleUpdate}
                    onCancel={backToList}
                    onUpload={handleUpload}
                />
            )}
        </div>
    );
}