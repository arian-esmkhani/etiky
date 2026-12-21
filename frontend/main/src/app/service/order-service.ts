import { Address, AdminOrderDetail, AdminOrderList, BulkStatusRes, OrderListQuery, OrderStatus, UserOrderList } from "../types/data-type";

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
    const response = await fetch(`/api${path}`, {
        method,
        credentials: 'include',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        const types: Record<number, string> = {
            400: 'VALIDATION_ERROR', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT_FOUND',
            409: 'CONFLICT_ERROR', 429: 'RATE_LIMIT_EXCEEDED', 500: 'INTERNAL_SERVER_ERROR',
        };
        throw { type: types[response.status] ?? 'UNKNOWN_ERROR' };
    }
    return response.json();
}

export const orderService = {
    GetAddress: () => request<{ address: Address | null }>('/address'),
    SaveAddress: (a: Address) => request<{ message: string }>('/address', 'POST', a),
    ListOrders: (f: OrderListQuery) =>
        request<AdminOrderList>(`/admin/order?${new URLSearchParams({
            page: String(f.page), status: f.status, q: f.q, from: f.from, to: f.to,
        })}`),
    GetOrderDetails: (ids: number[]) =>
        request<AdminOrderDetail[]>(`/admin/orders/details?ids=${ids.join(",")}`),
    BulkUpdateStatus: (ids: number[], status: OrderStatus) =>
        request<BulkStatusRes>('/admin/orders/status', 'PATCH', { ids, status }),
    GetOrder: (id: number) => request<AdminOrderDetail>(`/admin/order/${id}`),
    UpdateStatus: (id: number, status: OrderStatus, tracking_code: string) =>
        request<{ message: string }>(`/admin/order/${id}/status`, 'PATCH', { status, tracking_code }),
    ListMyOrders: (page: number) => request<UserOrderList>(`/order?page=${page}`),
};