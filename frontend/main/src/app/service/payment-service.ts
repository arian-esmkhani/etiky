import { PaymentRes, VerifyRes } from "../types/data-type";

export const paymentService = {
    async StartPayment(): Promise<PaymentRes> {
        const url = new URL(`/api/payment/start`, window.location.origin);

        const response = await fetch(url.toString(), {
            method: 'POST',
            credentials: 'include',
        });

        checkPaymentResponse(response);

        return response.json();
    },

    async VerifyPayment(authority: string, status: string): Promise<VerifyRes> {
        const url = new URL(`/api/payment/verify`, window.location.origin);
        url.searchParams.append('authority', authority);
        url.searchParams.append('status', status);

        const response = await fetch(url.toString(), {
            method: 'GET',
            credentials: 'include',
        });

        checkPaymentResponse(response);

        return response.json();
    },
};

function checkPaymentResponse(response: Response): void {
    if (!response.ok) {
        switch (response.status) {
            case 400:
                throw { type: 'VALIDATION_ERROR' };
            case 401:
                throw { type: 'UNAUTHORIZED' };
            case 403:
                throw { type: 'FORBIDDEN' };
            case 404:
                throw { type: 'NOT_FOUND' };
            case 429:
                throw { type: 'RATE_LIMIT_EXCEEDED' };
            case 500:
                throw { type: 'INTERNAL_SERVER_ERROR' };
            default:
                throw { type: 'UNKNOWN_ERROR' };
        }
    }
}