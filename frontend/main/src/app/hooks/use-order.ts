import { useCallback, useState } from "react";
import { orderService } from "../service/order-service";
import { ApiError } from "../types/api-type";
import { Address, OrderListQuery, OrderStatus } from "../types/data-type";
import { toHookError } from "../lib/auth";

const MESSAGES: Partial<Record<ApiError['type'], string>> = {
    VALIDATION_ERROR: 'اطلاعات وارد شده معتبر نیست',
    UNAUTHORIZED: 'ابتدا وارد حساب کاربری شوید',
    FORBIDDEN: 'دسترسی ادمین لازم است',
    NOT_FOUND: 'سفارش یافت نشد',
    CONFLICT_ERROR: 'وضعیت سفارش قبلاً تغییر کرده است',
    INTERNAL_SERVER_ERROR: 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید',
};

export const useOrder = () => {
    const [loading, setLoading] = useState(false);

    const call = useCallback(async <T>(action: () => Promise<T>): Promise<T> => {
        setLoading(true);
        try {
            return await action();
        } catch (err) {
            const { type } = err as ApiError;
            // CONFLICT here is not a stock error
            throw toHookError(type === 'CONFLICT_ERROR' ? undefined : type, MESSAGES[type] ?? 'خطا در ارتباط با سرور');
        } finally {
            setLoading(false);
        }
    }, []);

    const getAddress = useCallback(() => call(orderService.GetAddress), [call]);
    const saveAddress = useCallback((a: Address) => call(() => orderService.SaveAddress(a)), [call]);
    const listOrders = useCallback((q: OrderListQuery) =>
        call(() => orderService.ListOrders(q)), [call]);
    const getOrderDetails = useCallback((ids: number[]) =>
        call(() => orderService.GetOrderDetails(ids)), [call]);
    const bulkUpdateStatus = useCallback((ids: number[], status: OrderStatus) =>
        call(() => orderService.BulkUpdateStatus(ids, status)), [call]);
    const getOrder = useCallback((id: number) => call(() => orderService.GetOrder(id)), [call]);
    const updateStatus = useCallback((id: number, status: OrderStatus, code: string) =>
        call(() => orderService.UpdateStatus(id, status, code)), [call]);
    const listMyOrders = useCallback((page: number) =>
        call(() => orderService.ListMyOrders(page)), [call]);

    return { loading, getAddress, saveAddress, listOrders, listMyOrders, getOrder, getOrderDetails, updateStatus, bulkUpdateStatus };
};