'use client'

import { useEffect, useState } from "react";
import { BannerForm } from "@/app/components/admin/banner-form";
import { SlideEditor } from "@/app/components/admin/slide-editor";
import { useSite } from "@/app/hooks/use-site";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useToast } from "@/app/ui/toast";
import { SiteContent } from "@/app/lib/site";

export default function AdminSitePage() {
    const { getSite, saveBanner, saveSlide, deleteSlide, loading } = useSite();
    const { handleError } = useAuthGuard();
    const toast = useToast();
    const [content, setContent] = useState<SiteContent | null>(null);

    useEffect(() => {
        let active = true;
        getSite()
            .then((res) => { if (active) setContent(res); })
            .catch((err) => { if (active) handleError(err, true); });
        return () => { active = false; };
    }, [getSite, handleError]);

    const run = async (action: () => Promise<SiteContent>) => {
        try {
            setContent(await action());
            toast.success("ذخیره شد");
            return true;
        } catch (err) {
            handleError(err);
            return false;
        }
    };

    if (!content) return null;

    return (
        <div className="max-w-3xl mx-auto px-3 space-y-4 pb-28 md:pb-8">
            <h1 className="text-3xl font-bold text-[rgb(217,47,74)]">بنر و اسلایدر</h1>
            <BannerForm initial={content.banner} loading={loading}
                onSubmit={(banner) => run(() => saveBanner(banner))} />
            {content.slides.map((slide) => (
                <SlideEditor key={slide.id} slide={slide} loading={loading}
                    onSave={(data, id) => run(() => saveSlide(data, id))}
                    onDelete={(id) => run(() => deleteSlide(id))} />
            ))}
            <SlideEditor loading={loading} onSave={(data) => run(() => saveSlide(data))} />
        </div>
    );
}