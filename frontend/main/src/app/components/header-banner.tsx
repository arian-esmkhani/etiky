import { Banner } from "../lib/site";

export function HeaderBanner({ banner }: { banner: Banner }) {
    if (!banner.text) return null;

    return (
        <a
            href={banner.link || "#"}
            className="bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.15),rgba(0,0,0,0.02))]
            bg-[#d8d8d393] text-[#171717] text-center py-[0.7rem] sm:py-[0.9rem] px-4 text-sm font-medium
            w-full block"
        >
            {banner.text.split("**").map((part, i) =>
                i % 2 ? <span key={i} className="font-bold">{part}</span> : part)}
        </a>
    )
}