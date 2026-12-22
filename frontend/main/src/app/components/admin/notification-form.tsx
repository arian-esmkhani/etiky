"use client"

import { useState } from "react";
import { AppButton } from "@/app/ui/button";
import { AppInput } from "@/app/ui/inpute-lable";
import { AppTextarea } from "@/app/ui/textarea-lable";
import { FormField } from "@/app/ui/form-field";
import { useToast } from "@/app/ui/toast";
import { cn } from "@/app/lib/utils";
import { NotificationSendReq, UserNotification } from "@/app/types/data-type";
import {
    AUDIENCE_OPTIONS,
    BODY_MAX,
    buildNotificationReq,
    emptyNotificationForm,
    NotificationFormValues,
    TITLE_MAX,
    validateNotificationForm,
} from "@/app/lib/notification";
import { NotificationItem } from "@/app/components/notifications/notification-item";

interface NotificationFormProps {
    loading?: boolean;
    onSubmit: (req: NotificationSendReq) => Promise<boolean>;
}

const counter = (value: string, max: number) =>
    `${[...value].length.toLocaleString('fa-IR')} / ${max.toLocaleString('fa-IR')}`;

export function NotificationForm({ loading = false, onSubmit }: NotificationFormProps) {
    const toast = useToast();
    const [values, setValues] = useState<NotificationFormValues>(emptyNotificationForm);
    const [confirming, setConfirming] = useState(false);
    const [now] = useState(() => new Date().toISOString());

    // Any edit cancels a pending confirmation
    const set = <K extends keyof NotificationFormValues>(field: K) => (value: NotificationFormValues[K]) => {
        setConfirming(false);
        setValues((prev) => ({ ...prev, [field]: value }));
    };

    const submit = async () => {
        if (await onSubmit(buildNotificationReq(values))) setValues(emptyNotificationForm);
        setConfirming(false);
    };

    const handleSend = () => {
        const error = validateNotificationForm(values);
        if (error) return toast.warning(error);
        if (values.mode === "all") setConfirming(true);
        else submit();
    };

    const preview: UserNotification = {
        id: 0,
        type: "message",
        title: values.title.trim() || "عنوان اعلان",
        body: values.body.trim() || "متن پیام اینجا نمایش داده می‌شود",
        link: values.link.trim(),
        read: false,
        created_at: now,
    };

    return (
        <div className="space-y-4">
            <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
                <FormField label="مخاطب">
                    <div role="radiogroup" aria-label="مخاطب" className="inline-flex w-fit p-1 bg-gray-100 rounded-xl">
                        {AUDIENCE_OPTIONS.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                role="radio"
                                aria-checked={values.mode === value}
                                onClick={() => set("mode")(value)}
                                className={cn(
                                    "px-4 py-1.5 rounded-lg text-sm transition-colors",
                                    values.mode === value
                                        ? "bg-white text-[rgb(217,47,74)] font-bold shadow-sm"
                                        : "text-gray-600"
                                )}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </FormField>

                {values.mode === "user" && (
                    <FormField label="شماره موبایل کاربر">
                        <AppInput className="w-full" value={values.number} onChange={set("number")} />
                    </FormField>
                )}

                <FormField label="عنوان" hint={counter(values.title, TITLE_MAX)}>
                    <AppInput className="w-full" value={values.title} onChange={set("title")} />
                </FormField>
                <FormField label="متن پیام (اختیاری)" hint={counter(values.body, BODY_MAX)}>
                    <AppTextarea className="w-full" rows={4} value={values.body} onChange={set("body")} />
                </FormField>
                <FormField label="لینک (اختیاری)" hint="مثلاً /discounts یا /product/12">
                    <AppInput className="w-full" value={values.link} onChange={set("link")} />
                </FormField>

                {confirming ? (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm text-red-600">
                            این اعلان برای همه کاربران ارسال شود؟ این عمل برگشت‌پذیر نیست
                        </span>
                        <AppButton size="lg" onClick={submit} loading={loading}>بله، ارسال شود</AppButton>
                        <AppButton size="lg" tone="secondary" onClick={() => setConfirming(false)} disabled={loading}>
                            انصراف
                        </AppButton>
                    </div>
                ) : (
                    <AppButton size="lg" onClick={handleSend} loading={loading}>ارسال اعلان</AppButton>
                )}
            </div>

            <div className="space-y-2">
                <h2 className="text-sm font-bold text-gray-700">پیش‌نمایش (همان‌طور که کاربر می‌بیند)</h2>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <NotificationItem notification={preview} />
                </div>
            </div>
        </div>
    );
}