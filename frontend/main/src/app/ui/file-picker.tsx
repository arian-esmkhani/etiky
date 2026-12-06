"use client"

import { useRef } from "react";
import { cn } from "../lib/utils";
import { AppButton } from "./button";

interface FilePickerProps {
    label: string;
    files: File[];
    onChange: (files: File[]) => void;
    accept?: string;
    multiple?: boolean;
    className?: string;
}

export function FilePicker({
    label,
    files,
    onChange,
    accept = "image/*",
    multiple = false,
    className,
}: FilePickerProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <div className={cn("flex flex-col gap-1", className)}>
        <input
            ref={inputRef}
            type="file"
            hidden
            accept={accept}
            multiple={multiple}
            onChange={(e) => {
            onChange(Array.from(e.target.files ?? []));
            e.target.value = "";
            }}
        />
        <AppButton tone="secondary" onClick={() => inputRef.current?.click()}>
            {label}
        </AppButton>
        {files.length > 0 && (
            <span className="text-xs text-gray-500 break-all">
            {files.map((f) => f.name).join("، ")}
            </span>
        )}
        </div>
    );
}