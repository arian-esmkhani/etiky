import { AdminReviewList, ProductReviews } from "../types/data-type";

async function request<T>(path: string, method = "GET", body?: string): Promise<T> {
    const response = await fetch(`/api${path}`, {
        method,
        credentials: "include",
        headers: body === undefined ? undefined : { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify({ body }),
    });
    if (!response.ok) {
        const types: Record<number, string> = {
            400: "VALIDATION_ERROR", 401: "UNAUTHORIZED", 403: "FORBIDDEN", 404: "NOT_FOUND",
            429: "RATE_LIMIT_EXCEEDED", 500: "INTERNAL_SERVER_ERROR",
        };
        throw { type: types[response.status] ?? "UNKNOWN_ERROR" };
    }
    return response.json();
}

export const reviewService = {
    ForProduct: (id: number) => request<ProductReviews>(`/review/product/${id}`),
    Eligibility: (id: number) => request<{ can_review: boolean }>(`/review/eligibility?id=${id}`),
    Create: (id: number, text: string) => request(`/review/${id}`, "POST", text),
    CreateStore: (id: number, text: string) => request(`/admin/review/product/${id}`, "POST", text),
    SaveSummary: (id: number, text: string) =>
        request(`/admin/review/product/${id}/summary`, "PUT", text),
    List: (pending: boolean, page: number) =>
        request<AdminReviewList>(`/admin/review?pending=${pending}&page=${page}`),
    Approve: (id: number) => request(`/admin/review/${id}/approve`, "PATCH"),
    Delete: (id: number) => request(`/admin/review/${id}`, "DELETE"),
};