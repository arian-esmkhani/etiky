import { NotificationList, NotificationSendReq, NotificationSendRes, PushKeyRes } from "../types/data-type";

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
            429: 'RATE_LIMIT_EXCEEDED', 500: 'INTERNAL_SERVER_ERROR',
        };
        throw { type: types[response.status] ?? 'UNKNOWN_ERROR' };
    }
    return response.json();
}

export const notificationService = {
    List: (page: number) => request<NotificationList>(`/notification?page=${page}`),
    UnreadCount: () => request<{ count: number }>('/notification/unread'),
    MarkRead: (id: number) => request<{ message: string }>(`/notification/${id}/read`, 'PATCH'),
    MarkAllRead: () => request<{ message: string }>('/notification/read', 'PATCH'),
    PushKey: () => request<PushKeyRes>('/notification/push/key'),
    SavePush: (subscription: PushSubscriptionJSON) =>
        request<{ message: string }>('/notification/push', 'POST', subscription),
    DeletePush: (endpoint: string) =>
        request<{ message: string }>('/notification/push', 'DELETE', { endpoint }),
    Send: (data: NotificationSendReq) =>
        request<NotificationSendRes>('/admin/notification', 'POST', data),
};