import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_INTERNAL_URL ?? "http://localhost:5002";
const GATE_KEY = process.env.ADMIN_GATE_KEY;
const GATE_COOKIE = "admin_gate";
const PUBLIC_ADMIN = ["/admin/login", "/admin/forgot-password"];

async function isAdmin(req: NextRequest) {
    const token = req.cookies.get("access_token")?.value;
    if (!token) return false;
    try {
        const res = await fetch(`${API_URL}/api/auth/check`, {
            headers: { cookie: `access_token=${token}` },
            cache: "no-store",
        });
        return res.ok && (await res.json()).role === "admin";
    } catch {
        return false;
    }
}

export async function proxy(req: NextRequest) {
    const { pathname, search, searchParams } = req.nextUrl;
    const isPublic = PUBLIC_ADMIN.includes(pathname);

    // Secret link: marks this device as an admin device
    if (GATE_KEY && isPublic && searchParams.get("key") === GATE_KEY) {
        const res = NextResponse.redirect(new URL(pathname, req.url));
        res.cookies.set(GATE_COOKIE, GATE_KEY, {
            httpOnly: true,
            sameSite: "lax",
            secure: req.nextUrl.protocol === "https:",
            maxAge: 365 * 24 * 3600,
        });
        return res;
    }

    if (await isAdmin(req)) {
        return isPublic ? NextResponse.redirect(new URL("/admin", req.url)) : NextResponse.next();
    }

    if (GATE_KEY && req.cookies.get(GATE_COOKIE)?.value === GATE_KEY) {
        if (isPublic) return NextResponse.next();
        const login = new URL("/admin/login", req.url);
        login.searchParams.set("from", pathname + search);
        return NextResponse.redirect(login);
    }

    return NextResponse.rewrite(new URL("/_hidden", req.url)); // renders the 404 page
}

export const config = { matcher: ["/admin/:path*"] };