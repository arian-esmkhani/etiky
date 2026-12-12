
import { CartRes, CartQuantityRes } from "../types/data-type";

export const cartService = {

    // Cart routes

    async AddToCart(id: number): Promise<{ message: string }> {
        const url = new URL(`/api/cart/${id}`, window.location.origin);

        const response = await fetch(url.toString(), {
            method: 'POST',
        });

        checkCartResponse(response);

        return response.json();
    },

    async UpdateCartItem(
        id: number,
        status: boolean
    ): Promise<{ message: string }> {
        const url = new URL(`/api/cart/${id}`, window.location.origin);

        const response = await fetch(url.toString(), {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status }),
        });

        checkCartResponse(response);

        return response.json();
    },

    async RemoveFromCart(id: number): Promise<{ message: string }> {
        const url = new URL(`/api/cart/${id}`, window.location.origin);

        const response = await fetch(url.toString(), {
            method: 'DELETE',
        });

        checkCartResponse(response);

        return response.json();
    },

    async GetCart(): Promise<CartRes> {
        const url = new URL(`/api/cart`, window.location.origin);

        const response = await fetch(url.toString(), {
            method: 'GET',
        });

        checkCartResponse(response);

        return response.json();
    },

    async GetProductQuantity(id: number): Promise<CartQuantityRes> {
        const url = new URL(`/api/cart/quantity?id=${id}`, window.location.origin);

        const response = await fetch(url.toString(), {
            method: 'GET',
        });

        checkCartResponse(response);

        return response.json();
    },
};


function checkCartResponse(response: Response): void {
    if (!response.ok) {
        switch (response.status) {
            case 400:
                throw {
                    type: 'VALIDATION_ERROR'
                };

            case 401:
                throw {
                    type: 'UNAUTHORIZED'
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

            case 409:
                throw {
                    type: 'CONFLICT_ERROR'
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
