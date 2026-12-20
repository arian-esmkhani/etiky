import { DashboardRes } from "../types/data-type";

export const dashboardService = {
    async Get(): Promise<DashboardRes> {
        const response = await fetch('/api/admin/dashboard', { credentials: 'include' });

        if (!response.ok) {
            const types: Record<number, string> = {
                401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 429: 'RATE_LIMIT_EXCEEDED',
                500: 'INTERNAL_SERVER_ERROR',
            };
            throw { type: types[response.status] ?? 'UNKNOWN_ERROR' };
        }
        return response.json();
    },
};