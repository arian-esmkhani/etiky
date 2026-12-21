import { AdminProductDetail, AdminProductList, AdminProductState, PriceChangeReq, PriceChangeRes, ProductDto, QuickEditReq } from "../types/data-type";

export const productService = {
    // Admin routes
    async CreateProduct(data: FormData): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'POST',
            body: data,
        });

        checkProductResponse(response);

        return response.json();
    },

    async UpdateProduct(id: number, data: FormData): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'PATCH',
            body: data,
        });

        checkProductResponse(response);

        return response.json();
    },

    async SoftDeleteProduct(id: number): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/soft`, window.location.origin);
        const response = await fetch(url.toString(), { method: 'PATCH' });

        checkProductResponse(response);

        return response.json();
    },

    async HardDeleteProduct(id: number): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/permanent`, window.location.origin);
        const response = await fetch(url.toString(), { method: 'DELETE' });

        checkProductResponse(response);

        return response.json();
    },

    async RestoreProduct(id: number): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/restore`, window.location.origin);
        const response = await fetch(url.toString(), { method: 'PATCH' });

        checkProductResponse(response);

        return response.json();
    },

    async AddProductImages(id: number, data: FormData): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/images`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'POST',
            body: data,
        });

        checkProductResponse(response);

        return response.json();
    },

    async RemoveProductImages(id: number, imagePaths: string[]): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/images`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ imagePaths }),
        });

        checkProductResponse(response);

        return response.json();
    },

    async AddShippedImages(id: number, data: FormData): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/shipped`, window.location.origin);
        const response = await fetch(url.toString(), { method: 'POST', body: data });

        checkProductResponse(response);

        return response.json();
    },

    async RemoveShippedImages(id: number, imagePaths: string[]): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/shipped`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imagePaths }),
        });

        checkProductResponse(response);

        return response.json();
    },

    // Product routes
    async GetProductByID(id: number): Promise<ProductDto> {
        const url = new URL(`/api/product/${id}`, window.location.origin);
        const response = await fetch(url.toString(), { method: 'GET' });

        checkProductResponse(response);

        return response.json();
    },

    async GetAdminProductByID(id: number): Promise<AdminProductDetail> {
        const url = new URL(`/api/admin/product/${id}`, window.location.origin);
        const response = await fetch(url.toString(), { method: 'GET' });

        checkProductResponse(response);

        return response.json();
    },

    async SearchProducts(q: string, page: number, state: AdminProductState): Promise<AdminProductList> {
        const url = new URL(`/api/admin/product`, window.location.origin);
        url.searchParams.append('page', String(page));
        if (q) url.searchParams.append('q', q);
        if (state) url.searchParams.append('state', state);
        const response = await fetch(url.toString(), { method: 'GET' });

        checkProductResponse(response);

        return response.json();
    },

    async ChangePrices(data: PriceChangeReq): Promise<PriceChangeRes> {
        const url = new URL(`/api/admin/products/prices`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        checkProductResponse(response);

        return response.json();
    },

    async QuickEditProduct(id: number, data: QuickEditReq): Promise<{ message: string }> {
        const url = new URL(`/api/admin/product/${id}/quick`, window.location.origin);
        const response = await fetch(url.toString(), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        checkProductResponse(response);

        return response.json();
    },
};

function checkProductResponse(response: Response): void {
    if (!response.ok) {
        switch (response.status) {
            case 400:
                throw {
                    type: 'VALIDATION_ERROR'
                };
            case 422:
                throw {
                    type: 'VALIDATION_ERROR'
                };
            case 429:
                throw {
                    type: 'RATE_LIMIT_EXCEEDED'
                };
            case 500:
                throw {
                    type: 'INTERNAL_SERVER_ERROR'
                };
            case 404:
                throw {
                    type: 'NOT_FOUND'
                };
            default:
                throw {
                    type: 'UNKNOWN_ERROR'
                };
        }
    }
}