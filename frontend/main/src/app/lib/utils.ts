import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Internal paths ("/...", not "//") or http(s) URLs only; blocks javascript: and similar
export const isSafeHref = (href?: string): href is string =>
  !!href && href.length <= 500 && /^(\/(?!\/)\S*|https?:\/\/\S+)$/.test(href)