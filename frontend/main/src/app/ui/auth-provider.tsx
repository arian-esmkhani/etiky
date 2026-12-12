"use client";

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

interface AuthContextType {
    isAuthenticated: boolean | null; // null = not checked yet
    loading: boolean;
    setAuthenticated: (value: boolean) => void;
    refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

/**
 * Shared auth state for the whole app.
 * Nav lives in layout and never remounts, so login must update this context directly.
*/
export function AuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

    const refresh = useCallback(async () => {
        try {
            const response = await fetch('/api/auth/check', {
                credentials: 'include',
                cache: 'no-store',
            });
            setIsAuthenticated(response.ok);
        } catch {
            setIsAuthenticated(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        fetch('/api/auth/check', { credentials: 'include', cache: 'no-store' })
            .then((res) => { if (active) setIsAuthenticated(res.ok); })
            .catch(() => { if (active) setIsAuthenticated(false); });
        return () => { active = false; };
    }, []);

    const value = useMemo<AuthContextType>(() => ({
        isAuthenticated,
        loading: isAuthenticated === null,
        setAuthenticated: setIsAuthenticated,
        refresh,
    }), [isAuthenticated, refresh]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthStatus() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuthStatus must be used within an AuthProvider");
    }
    return context;
}