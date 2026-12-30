import { useEffect, useState } from "react";

const DAY = 86_400;
const TEHRAN_OFFSET = 3.5 * 3600; // no daylight saving in Iran

const secondsLeft = () => DAY - ((Math.floor(Date.now() / 1000) + TEHRAN_OFFSET) % DAY);

// null until mounted, so server and client markup match
export function useDailyCountdown() {
    const [left, setLeft] = useState<number | null>(null);

    useEffect(() => {
        const tick = () => setLeft(secondsLeft());
        const first = setTimeout(tick, 0);
        const timer = setInterval(tick, 1000);
        return () => {
            clearTimeout(first);
            clearInterval(timer);
        };
    }, []);

    return left;
}