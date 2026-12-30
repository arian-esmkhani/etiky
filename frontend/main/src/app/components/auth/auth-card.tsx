import { ReactNode } from "react";
import Image from "next/image";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div dir="rtl" className="mx-auto mt-10 sm:mt-20 mb-28 w-[92vw] max-w-md p-6 sm:p-10 rounded-4xl
        shadow-xl/30 bg-[rgba(240,221,224,0.19)] flex flex-col items-center gap-6">
            <Image src="/etiky.svg" alt="etiky" width={113} height={30} priority />
            <h1 className="text-lg font-bold text-gray-800">{title}</h1>
            <div className="w-full space-y-4">{children}</div>
        </div>
    );
}