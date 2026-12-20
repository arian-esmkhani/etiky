import { PreviewProductRes, WishlistStatusRes } from "../types/data-type";

async function request<T>(path: string, method = 'GET'): Promise<T> {
    const response = await fetch(`/api/wishlist${path}`, { method, credentials: 'include' });

    if (!response.ok) {
        const types: Record<number, string> = {
            400: 'VALIDATION_ERROR', 401: 'UNAUTHORIZED', 404: 'NOT_FOUND',
            429: 'RATE_LIMIT_EXCEEDED', 500: 'INTERNAL_SERVER_ERROR',
        };
        throw { type: types[response.status] ?? 'UNKNOWN_ERROR' };
    }
    return response.json();
}

export const wishlistService = {
    List: (page: number) => request<PreviewProductRes>(`?page=${page}`),
    Status: (id: number) => request<WishlistStatusRes>(`/status?id=${id}`),
    Add: (id: number) => request<{ message: string }>(`/${id}`, 'POST'),
    Remove: (id: number) => request<{ message: string }>(`/${id}`, 'DELETE'),
};