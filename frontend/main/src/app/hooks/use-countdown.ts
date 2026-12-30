import { useEffect, useState } from "react";

export function useCountdown(initial: number) {
    const [left, setLeft] = useState(initial);

    useEffect(() => {
        if (left <= 0) return;
        const timer = setTimeout(() => setLeft(left - 1), 1000);
        return () => clearTimeout(timer);
    }, [left]);

    return [left, setLeft] as const;
}