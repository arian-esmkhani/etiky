export const CATEGORIES = [
    { id: 1, slug: "women", title: "زنانه", img: "/setcategoory.webp" },
    { id: 2, slug: "men", title: "مردانه", img: "/setcategoory.webp" },
    { id: 3, slug: "set", title: "ست", img: "/setcategoory.webp" },
    { id: 4, slug: "leather", title: "بند چرم", img: "/setcategoory.webp" },
    { id: 5, slug: "metal", title: "بند فلزی", img: "/setcategoory.webp" },
    { id: 6, slug: "kids", title: "کودک و نوجوان", img: "/setcategoory.webp" },
    { id: 7, slug: "digital", title: "دیجیتال", img: "/setcategoory.webp" },
    { id: 8, slug: "gift", title: "پیشنهاد هدیه", img: "/setcategoory.webp" },
];
export const categoryPath = (slug: string) => (slug === "set" ? "/sets" : `/category/${slug}`);