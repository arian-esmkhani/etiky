import { useCallback, useEffect, useState } from "react";
import { productService } from "../service/product-service";
import { ApiError } from "../types/api-type";
import { AdminProductList, AdminProductState } from "../types/data-type";

interface SearchQuery {
    q: string;
    page: number;
    state: AdminProductState;
}

interface SearchResult {
    query: SearchQuery;
    data: AdminProductList | null;
    error: string | null;
}

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'عبارت جستجو معتبر نیست',
    RATE_LIMIT_EXCEEDED: 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useProductSearch = () => {
    const [query, setQuery] = useState<SearchQuery>({ q: "", page: 0, state: "" });
    const [result, setResult] = useState<SearchResult | null>(null);

    useEffect(() => {
        let active = true;
        productService.SearchProducts(query.q, query.page, query.state)
            .then((data) => {
                if (active) setResult({ query, data, error: null });
            })
            .catch((err: ApiError) => {
                const error = MESSAGES[err.type] ?? 'خطا در دریافت محصولات';
                if (active) setResult({ query, data: null, error });
            });
        return () => { active = false; };
    }, [query]);

    const search = useCallback((q: string) => setQuery((prev) => ({ ...prev, q, page: 0 })), []);
    const setStateFilter = useCallback((state: AdminProductState) =>
        setQuery((prev) => ({ ...prev, state, page: 0 })), []);
    const setPage = useCallback((page: number) => setQuery((prev) => ({ ...prev, page })), []);
    const reload = useCallback(() => setQuery((prev) => ({ ...prev })), []);

    return {
        data: result?.data ?? null,
        error: result?.error ?? null,
        loading: result?.query !== query,
        page: query.page,
        state: query.state,
        search,
        setStateFilter,
        setPage,
        reload,
    };
};