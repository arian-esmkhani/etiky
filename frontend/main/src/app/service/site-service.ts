import { Banner, SiteContent } from "../lib/site";

async function request(path: string, method = 'GET', body?: FormData | Banner): Promise<SiteContent> {
    const isJson = body && !(body instanceof FormData);
    const response = await fetch(`/api${path}`, {
        method,
        credentials: 'include',
        cache: 'no-store',
        headers: isJson ? { 'Content-Type': 'application/json' } : undefined,
        body: isJson ? JSON.stringify(body) : (body as FormData | undefined),
    });

    if (!response.ok) {
        const types: Record<number, string> = {
            400: 'VALIDATION_ERROR', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND',
            429: 'RATE_LIMIT_EXCEEDED', 500: 'INTERNAL_SERVER_ERROR',
        };
        throw { type: types[response.status] ?? 'UNKNOWN_ERROR' };
    }
    return response.json();
}

export const siteService = {
    Get: () => request('/site'),
    SaveBanner: (banner: Banner) => request('/admin/site/banner', 'PUT', banner),
    SaveSlide: (data: FormData, id?: number) =>
        request(`/admin/site/slides${id ? `/${id}` : ''}`, id ? 'PATCH' : 'POST', data),
    DeleteSlide: (id: number) => request(`/admin/site/slides/${id}`, 'DELETE'),
};