import { ArticleDto, ArticleListRes, ArticleListState, ArticleReq } from "../types/data-type";

const ARTICLE_ADMIN_BASE = "/api/admin/article";

const buildUrl = (path = "") => new URL(`${ARTICLE_ADMIN_BASE}${path}`, window.location.origin);

const jsonInit = (method: string, body: unknown): RequestInit => ({
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
});

async function request<T>(url: URL, init: RequestInit): Promise<T> {
    const response = await fetch(url.toString(), init);
    checkArticleResponse(response);
    return response.json();
}

export const articleService = {
    async ListArticles(page = 0, q = "", state: ArticleListState = ""): Promise<ArticleListRes> {
        const url = buildUrl();
        url.searchParams.append('page', String(page));
        if (q) url.searchParams.append('q', q);
        if (state) url.searchParams.append('state', state);
        return request(url, { method: 'GET' });
    },

    async GetArticle(id: number): Promise<ArticleDto> {
        return request(buildUrl(`/${id}`), { method: 'GET' });
    },

    async CreateArticle(data: ArticleReq): Promise<{ message: string; id: number }> {
        return request(buildUrl(), jsonInit('POST', data));
    },

    async UpdateArticle(id: number, data: ArticleReq): Promise<{ message: string }> {
        return request(buildUrl(`/${id}`), jsonInit('PATCH', data));
    },

    async SoftDeleteArticle(id: number): Promise<{ message: string }> {
        return request(buildUrl(`/${id}/soft`), { method: 'PATCH' });
    },

    async RestoreArticle(id: number): Promise<{ message: string }> {
        return request(buildUrl(`/${id}/restore`), { method: 'PATCH' });
    },

    async HardDeleteArticle(id: number): Promise<{ message: string }> {
        return request(buildUrl(`/${id}/permanent`), { method: 'DELETE' });
    },

    async UploadImage(file: File): Promise<{ path: string }> {
        const data = new FormData();
        data.append('image', file);
        return request(buildUrl('/image'), { method: 'POST', body: data });
    },
};

function checkArticleResponse(response: Response): void {
    if (response.ok) return;
    switch (response.status) {
        case 400:
            throw { type: 'VALIDATION_ERROR' };
        case 401:
            throw { type: 'UNAUTHORIZED' };
        case 403:
            throw { type: 'FORBIDDEN' };
        case 404:
            throw { type: 'NOT_FOUND' };
        case 409:
            throw { type: 'CONFLICT_ERROR' };
        case 429:
            throw { type: 'RATE_LIMIT_EXCEEDED' };
        case 500:
            throw { type: 'INTERNAL_SERVER_ERROR' };
        default:
            throw { type: 'UNKNOWN_ERROR' };
    }
}