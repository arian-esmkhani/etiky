import { StockAlertStatusRes } from "../types/data-type";

async function request<T>(path: string, method = 'GET'): Promise<T> {
    const response = await fetch(`/api/stock-alert${path}`, { method, credentials: 'include' });

    if (!response.ok) {
        const types: Record<number, string> = {
            400: 'VALIDATION_ERROR', 401: 'UNAUTHORIZED', 409: 'CONFLICT_ERROR',
            429: 'RATE_LIMIT_EXCEEDED', 500: 'INTERNAL_SERVER_ERROR',
        };
        throw { type: types[response.status] ?? 'UNKNOWN_ERROR' };
    }
    return response.json();
}

export const stockAlertService = {
    Status: (id: number) => request<StockAlertStatusRes>(`/status?id=${id}`),
    Subscribe: (id: number) => request<{ message: string }>(`/${id}`, 'POST'),
    Unsubscribe: (id: number) => request<{ message: string }>(`/${id}`, 'DELETE'),
};