import { useCallback, useState } from "react";
import { productService } from "../service/product-service";
import { ApiError } from "../types/api-type";
import { AdminProductDetail, PriceChangeReq, PriceChangeRes, ProductDto, QuickEditReq } from "../types/data-type";

export const useProduct = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createProduct = useCallback(async (data: FormData): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.CreateProduct(data);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'اطلاعات وارد شده معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در ایجاد محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateProduct = useCallback(async (id: number, data: FormData): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.UpdateProduct(id, data);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'اطلاعات وارد شده معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در ویرایش محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const softDeleteProduct = useCallback(async (id: number): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.SoftDeleteProduct(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در حذف محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const hardDeleteProduct = useCallback(async (id: number): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.HardDeleteProduct(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در حذف دائمی محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const restoreProduct = useCallback(async (id: number): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.RestoreProduct(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در بازیابی محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const addProductImages = useCallback(async (id: number, data: FormData): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.AddProductImages(id, data);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'اطلاعات تصاویر معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در افزودن تصاویر محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const removeProductImages = useCallback(async (id: number, imagePaths: string[]): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.RemoveProductImages(id, imagePaths);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'اطلاعات تصاویر معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'NOT_FOUND':
                    errorMessage = 'محصول مورد نظر یافت نشد';
                    break;
                default:
                    errorMessage = 'خطا در حذف تصاویر محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const addShippedImages = useCallback(async (id: number, data: FormData): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.AddShippedImages(id, data);
        } catch (err) {
            const message = (err as ApiError).type === 'VALIDATION_ERROR'
                ? 'تصاویر نامعتبر است یا از سقف ۳۰ عکس بیشتر می‌شود'
                : 'خطا در افزودن عکس‌های ارسالی';
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    const removeShippedImages = useCallback(async (id: number, imagePaths: string[]): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.RemoveShippedImages(id, imagePaths);
        } catch {
            const message = 'خطا در حذف عکس ارسالی';
            setError(message);
            throw new Error(message);
        } finally {
            setLoading(false);
        }
    }, []);

    const getProductByID = useCallback(async (id: number): Promise<ProductDto | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.GetProductByID(id);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'شناسه محصول معتبر نیست';
                    break;
                case 'NOT_FOUND':
                    errorMessage = 'محصول مورد نظر یافت نشد';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در دریافت محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const getAdminProductByID = useCallback(async (id: number): Promise<AdminProductDetail | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.GetAdminProductByID(id);
        } catch (err) {
            const errorMessage = (err as ApiError).type === 'NOT_FOUND'
                ? 'محصول مورد نظر یافت نشد'
                : 'خطا در دریافت محصول';
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const changePrices = useCallback(async (data: PriceChangeReq): Promise<PriceChangeRes | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.ChangePrices(data);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'مقادیر وارد شده معتبر نیست';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در تغییر قیمت محصولات';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const quickEditProduct = useCallback(async (id: number, data: QuickEditReq): Promise<{ message: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            return await productService.QuickEditProduct(id, data);
        } catch (err) {
            const error = err as ApiError;
            let errorMessage = '';
            switch (error.type) {
                case 'VALIDATION_ERROR':
                    errorMessage = 'مقدار وارد شده معتبر نیست';
                    break;
                case 'NOT_FOUND':
                    errorMessage = 'محصول یافت نشد یا حذف موقت شده است';
                    break;
                case 'RATE_LIMIT_EXCEEDED':
                    errorMessage = 'تعداد درخواست‌های شما بیش از حد مجاز است، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                case 'INTERNAL_SERVER_ERROR':
                    errorMessage = 'خطای سرور، لطفاً دقایقی دیگر تلاش کنید';
                    break;
                default:
                    errorMessage = 'خطا در ویرایش سریع محصول';
            }
            setError(errorMessage);
            throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        createProduct,
        updateProduct,
        softDeleteProduct,
        hardDeleteProduct,
        restoreProduct,
        addProductImages,
        removeProductImages,
        addShippedImages,
        removeShippedImages,
        getProductByID,
        getAdminProductByID,
        changePrices,
        quickEditProduct,
    };
};
