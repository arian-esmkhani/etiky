import { ProductDto } from "../types/data-type";

export interface ProductFormValues {
    name: string;
    description: string;
    mark: string;
    price: string;
    discount: string;
    count: string;
    sales: string;
    features: string;
    tags: string;
    model_code: string;
    variant: string;
}

export const emptyProductForm: ProductFormValues = {
    name: "",
    description: "",
    mark: "",
    price: "",
    discount: "0",
    count: "",
    sales: "0",
    features: "",
    tags: "",
    model_code: "",
    variant: "",
};

export const productToFormValues = (p: ProductDto): ProductFormValues => ({
    name: p.name,
    description: p.description,
    mark: p.mark,
    price: String(p.price),
    discount: String(p.discount),
    count: String(p.count),
    sales: String(p.sales_count),
    features: (p.features ?? []).join("، "),
    tags: (p.tags ?? []).join("، "),
    model_code: p.model_code ?? "",
    variant: p.variant ?? "",
});

// Splits a comma separated string (English or Persian comma) into a clean list
const splitList = (value: string): string[] =>
    value.split(/[,،]/).map((s) => s.trim()).filter(Boolean);

export function buildProductFormData(
    values: ProductFormValues,
    image: File | null,
    gallery: File[] = []
    ): FormData {
    const data = new FormData();
    data.append("name", values.name.trim());
    data.append("description", values.description.trim());
    data.append("mark", values.mark.trim());
    data.append("price", values.price);
    data.append("discount", values.discount || "0");
    data.append("count", values.count);
    data.append("sales", values.sales || "0");
    data.append("features", JSON.stringify(splitList(values.features)));
    data.append("tags", JSON.stringify(splitList(values.tags)));
    data.append("model_code", values.model_code.trim().toLowerCase());
    data.append("variant", values.variant);
    if (image) data.append("image", image);
    gallery.forEach((file) => data.append("images", file));
    return data;
}