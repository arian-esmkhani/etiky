"use client"

import { KeyboardEvent, ReactNode, useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { useToast } from "@/app/ui/toast";
import { parseQuickValue } from "@/app/lib/product-quick-edit";

interface ProductQuickFieldProps {
    label: string;
    value: number;
    min: number;
    max: number;
    disabled?: boolean;
    children: ReactNode; // how the value is displayed
    onSave: (value: number) => Promise<boolean>;
}

// Click to edit, Enter or ✓ to save, Esc or ✕ to cancel
export function ProductQuickField({ label, value, min, max, disabled = false, children, onSave }: ProductQuickFieldProps) {
    const toast = useToast();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [saving, setSaving] = useState(false);

    const open = () => {
        setDraft(String(value));
        setEditing(true);
    };

    const save = async () => {
        if (saving) return;
        const next = parseQuickValue(draft, min, max);
        if (next === null) return toast.warning("مقدار واردشده معتبر نیست");
        if (next === value) return setEditing(false);

        setSaving(true);
        const ok = await onSave(next);
        setSaving(false);
        if (ok) setEditing(false);
    };

    const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") save();
        else if (e.key === "Escape") setEditing(false);
    };

    return (
        <div className="flex flex-col items-center gap-0.5 min-w-20">
            <span className="text-[11px] text-gray-400">{label}</span>
            {disabled ? (
                <span className="text-sm font-bold text-gray-500">{children}</span>
            ) : editing ? (
                <div className="flex items-center gap-1">
                    <input
                        autoFocus
                        inputMode="numeric"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={handleKey}
                        disabled={saving}
                        aria-label={label}
                        className="w-24 p-1 px-2 rounded-xl border-2 border-amber-200 bg-amber-200/43 text-sm
                        text-gray-800 text-center focus:outline-none focus:border-[rgb(217,47,74)]"
                    />
                    <button type="button" onClick={save} disabled={saving} aria-label="ذخیره"
                        className="p-1 rounded-lg text-green-600 hover:bg-green-50 disabled:opacity-50">
                        <Check className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => setEditing(false)} disabled={saving} aria-label="انصراف"
                        className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ) : (
                <button type="button" onClick={open} aria-label={`ویرایش ${label}`}
                    className="group flex items-center gap-1 text-sm font-bold text-gray-900
                    hover:text-[rgb(217,47,74)] transition-colors">
                    {children}
                    <Pencil className="w-3 h-3 text-gray-400 group-hover:text-[rgb(217,47,74)]" />
                </button>
            )}
        </div>
    );
}