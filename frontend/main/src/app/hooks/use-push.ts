import { useCallback, useEffect, useState } from "react";
import { notificationService } from "../service/notification-service";
import {
    currentSubscription,
    isPushSupported,
    PushStatus,
    readPushStatus,
    urlBase64ToUint8Array,
} from "../lib/push";

async function subscribeBrowser(): Promise<void> {
    const { public_key, enabled } = await notificationService.PushKey();
    if (!enabled) throw new Error("push is not configured");

    await navigator.serviceWorker.register("/sw.js");
    const registration = await navigator.serviceWorker.ready;
    const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(public_key),
        }));
    await notificationService.SavePush(subscription.toJSON());
}

/**
 * Browser push state for this device.
 * enable: asks permission (call it straight from a click) and subscribes.
 * sync: after login, re-attaches an existing browser subscription to the logged-in user.
 * detach: before logout, removes this browser from the user (permission is kept).
 */
export const usePush = () => {
    const [status, setStatus] = useState<PushStatus>("checking");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let active = true;
        readPushStatus().then((value) => { if (active) setStatus(value); });
        return () => { active = false; };
    }, []);

    const enable = useCallback(async (): Promise<boolean> => {
        if (!isPushSupported()) return false;
        setBusy(true);
        try {
            const permission = await Notification.requestPermission();
            if (permission !== "granted") {
                setStatus(permission === "denied" ? "blocked" : "off");
                return false;
            }
            await subscribeBrowser();
            setStatus("on");
            return true;
        } catch {
            setStatus("off");
            return false;
        } finally {
            setBusy(false);
        }
    }, []);

    const disable = useCallback(async () => {
        setBusy(true);
        try {
            const subscription = await currentSubscription();
            if (subscription) {
                await notificationService.DeletePush(subscription.endpoint).catch(() => {});
                await subscription.unsubscribe();
            }
            setStatus("off");
        } catch {
            // keep the current status
        } finally {
            setBusy(false);
        }
    }, []);

    const sync = useCallback(async () => {
        if (!isPushSupported() || Notification.permission !== "granted") return;
        try {
            const subscription = await currentSubscription();
            if (subscription) await notificationService.SavePush(subscription.toJSON());
        } catch {
            // push is optional
        }
    }, []);

    const detach = useCallback(async () => {
        if (!isPushSupported()) return;
        try {
            const subscription = await currentSubscription();
            if (subscription) await notificationService.DeletePush(subscription.endpoint);
        } catch {
            // logging out must never fail because of push
        }
    }, []);

    return { status, busy, enable, disable, sync, detach };
};