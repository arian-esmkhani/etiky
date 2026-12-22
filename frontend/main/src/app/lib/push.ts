export type PushStatus = "checking" | "unsupported" | "blocked" | "off" | "on";

export const isPushSupported = () =>
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;

export async function currentSubscription(): Promise<PushSubscription | null> {
    const registration = await navigator.serviceWorker.getRegistration();
    return registration ? registration.pushManager.getSubscription() : null;
}

export async function readPushStatus(): Promise<PushStatus> {
    if (!isPushSupported()) return "unsupported";
    if (Notification.permission === "denied") return "blocked";
    const subscription = await currentSubscription().catch(() => null);
    return subscription && Notification.permission === "granted" ? "on" : "off";
}

// VAPID public key (URL-safe base64) -> bytes for pushManager.subscribe
export function urlBase64ToUint8Array(base64Url: string) {
    const padded = (base64Url + "=".repeat((4 - (base64Url.length % 4)) % 4))
        .replace(/-/g, "+")
        .replace(/_/g, "/");
    const raw = atob(padded);
    const bytes = new Uint8Array(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return bytes;
}