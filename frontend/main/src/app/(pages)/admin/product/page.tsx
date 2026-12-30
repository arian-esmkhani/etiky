'use client'

import { useState } from "react";
import { useProduct } from "@/app/hooks/use-product";
import { useProductSearch } from "@/app/hooks/use-product-search";
import { AdminProductDetail, QuickEditReq } from "@/app/types/data-type";
import { useToast } from "@/app/ui/toast";
import { AppButton } from "@/app/ui/button";
import { ProductSearch } from "@/app/components/admin/product-search";
import { ProductList } from "@/app/components/admin/product-list";
import { ProductDetails } from "@/app/components/admin/product-details";
import { ProductForm } from "@/app/components/admin/product-form";
import { ProductGallery } from "@/app/components/admin/product-gallery";
import {
    buildProductFormData,
    ProductFormValues,
    productToFormValues,
} from "@/app/lib/product-form-data";
import { ProductReviewManager } from "@/app/components/admin/product-review-manager";

type Mode = 'list' | 'view' | 'create' | 'edit';

export default function AdminProductPage() {
    const {
        loading,
        getAdminProductByID,
        createProduct,
        updateProduct,
        softDeleteProduct,
        restoreProduct,
        hardDeleteProduct,
        addProductImages,
        removeProductImages,
        addShippedImages,
        removeShippedImages,
        quickEditProduct,
    } = useProduct();
    const list = useProductSearch();
    const toast = useToast();
    const [mode, setMode] = useState<Mode>('list');
    const [product, setProduct] = useState<AdminProductDetail | null>(null);

    // Runs a hook action and shows its error message as a toast
    const run = async <T,>(action: () => Promise<T>): Promise<T | null> => {
        try {
            return await action();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "خطای نامشخص");
            return null;
        }
    };

    const showList = () => {
        setProduct(null);
        setMode('list');
    };

    const loadProduct = async (id: number) => {
        const data = await run(() => getAdminProductByID(id));
        if (data) {
            setProduct(data);
            setMode('view');
        }
    };

    const handleSearch = (q: string) => {
        list.search(q);
        showList();
    };

    const handleCreate = async (values: ProductFormValues, image: File | null, gallery: File[]) => {
        const res = await run(() => createProduct(buildProductFormData(values, image, gallery)));
        if (res) {
            toast.success("محصول با موفقیت ایجاد شد");
            list.reload();
            showList();
        }
    };

    const handleUpdate = async (values: ProductFormValues, image: File | null) => {
        if (!product) return;
        const res = await run(() => updateProduct(product.id, buildProductFormData(values, image)));
        if (res) {
            toast.success("محصول با موفقیت ویرایش شد");
            list.reload();
            await loadProduct(product.id);
        }
    };

    const handleToggleDeleted = async () => {
        if (!product) return;
        const { id, is_deleted } = product;
        const res = await run(() => (is_deleted ? restoreProduct(id) : softDeleteProduct(id)));
        if (res) {
            toast.success(is_deleted ? "محصول بازگردانی شد" : "محصول به صورت موقت حذف شد");
            list.reload();
            await loadProduct(id);
        }
    };

    const handleDelete = async () => {
        if (!product) return;
        const res = await run(() => hardDeleteProduct(product.id));
        if (res) {
            toast.success("محصول برای همیشه حذف شد");
            list.reload();
            showList();
        }
    };

    const handleAddImages = async (files: File[]): Promise<boolean> => {
        if (!product) return false;
        const data = new FormData();
        files.forEach((file) => data.append("images", file));
        const res = await run(() => addProductImages(product.id, data));
        if (!res) return false;
        toast.success("تصاویر اضافه شد");
        await loadProduct(product.id);
        return true;
    };

    const handleRemoveImage = async (path: string) => {
        if (!product) return;
        const res = await run(() => removeProductImages(product.id, [path]));
        if (res) {
            toast.success("تصویر حذف شد");
            await loadProduct(product.id);
        }
    };

    const handleAddShipped = async (files: File[]): Promise<boolean> => {
        if (!product) return false;
        const data = new FormData();
        files.forEach((file) => data.append("images", file));
        const res = await run(() => addShippedImages(product.id, data));
        if (!res) return false;
        toast.success("عکس‌های ارسالی اضافه شد");
        await loadProduct(product.id);
        return true;
    };

    const handleRemoveShipped = async (path: string) => {
        if (!product) return;
        const res = await run(() => removeShippedImages(product.id, [path]));
        if (res) {
            toast.success("عکس ارسالی حذف شد");
            await loadProduct(product.id);
        }
    };

    const handleQuickEdit = async (id: number, patch: QuickEditReq): Promise<boolean> => {
        const res = await run(() => quickEditProduct(id, patch));
        if (!res) return false;
        toast.success("ذخیره شد");
        list.reload();
        return true;
    };

    return (
        <div className="max-w-5xl mx-auto px-3 lg:mt-2 space-y-6 pb-28 md:pb-8" dir="rtl">
            <div>
                <h1 className="text-3xl font-bold text-[rgb(217,47,74)] mb-2 text-right">
                    مدیریت محصولات
                </h1>
                <p className="text-gray-600 text-right">
                    جستجو، ایجاد، ویرایش و حذف محصول
                </p>
            </div>

            <ProductSearch
                loading={list.loading}
                state={list.state}
                onSearch={handleSearch}
                onStateChange={(state) => { list.setStateFilter(state); showList(); }}
                onCreate={() => { setProduct(null); setMode('create'); }}
            />

            {mode === 'list' && (
                <ProductList
                    data={list.data}
                    error={list.error}
                    loading={list.loading}
                    page={list.page}
                    onSelect={loadProduct}
                    onPageChange={list.setPage}
                    onQuickEdit={handleQuickEdit}
                />
            )}

            {mode === 'create' && (
                <ProductForm mode="create" loading={loading} onSubmit={handleCreate} onCancel={showList} />
            )}

            {product && mode === 'edit' && (
                <ProductForm
                    key={product.id}
                    mode="edit"
                    initialValues={productToFormValues(product)}
                    loading={loading}
                    onSubmit={handleUpdate}
                    onCancel={() => setMode('view')}
                />
            )}

            {product && mode === 'view' && (
                <>
                    <AppButton tone="secondary" onClick={showList}>بازگشت به لیست</AppButton>
                    <ProductDetails
                        key={product.id}
                        product={product}
                        loading={loading}
                        onEdit={() => setMode('edit')}
                        onToggleDeleted={handleToggleDeleted}
                        onDelete={handleDelete}
                    />
                    <ProductReviewManager key={`review-${product.id}`} productId={product.id} />
                    {!product.is_deleted && (
                        <>
                            <ProductGallery
                                images={product.images}
                                loading={loading}
                                onAdd={handleAddImages}
                                onRemove={handleRemoveImage}
                            />
                            <ProductGallery
                                title="عکس‌های ارسالی"
                                images={product.shipped_images ?? []}
                                loading={loading}
                                onAdd={handleAddShipped}
                                onRemove={handleRemoveShipped}
                            />
                        </>
                    )}
                </>
            )}
        </div>
    );
}