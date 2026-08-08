/**
 * proxy.ts  —  Route Guard (Next.js Proxy)
 *
 * Runs on every request (except API routes and static assets).
 * Performs optimistic auth checks using the JWT cookie — no DB calls.
 *
 * Protected routes  → redirect unauthenticated users to /login
 * Auth routes       → redirect authenticated users to /dashboard
 */

import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/config';
import { verifyToken } from '@/lib/auth';

// ---------------------------------------------------------------------------
// Route classification
// ---------------------------------------------------------------------------

/** Routes that require a valid session. Prefix-matched. */
const PROTECTED_PREFIXES = ['/dashboard'];

/** Routes that authenticated users should not visit. Exact-matched. */
const AUTH_ONLY_ROUTES = ['/login', '/signup'];

// ---------------------------------------------------------------------------
// Proxy handler
// ---------------------------------------------------------------------------

export default async function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;

    const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
    const isAuthOnly = AUTH_ONLY_ROUTES.includes(pathname);

    // Fast-path: nothing special about this route
    if (!isProtected && !isAuthOnly) return NextResponse.next();

    // Read token from cookie (no await needed — req.cookies is synchronous)
    const token = req.cookies.get(SESSION_COOKIE)?.value ?? null;
    const session = token ? verifyToken(token) : null;
    const isAuthenticated = session !== null;

    // Unauthenticated user hitting a protected route
    if (isProtected && !isAuthenticated) {
        const loginUrl = new URL('/login', req.nextUrl);
        loginUrl.searchParams.set('next', pathname); // preserve intended destination
        return NextResponse.redirect(loginUrl);
    }

    // Authenticated user hitting an auth-only route (e.g. /login)
    if (isAuthOnly && isAuthenticated) {
        return NextResponse.redirect(new URL('/dashboard', req.nextUrl));
    }

    return NextResponse.next();
}

// ---------------------------------------------------------------------------
// Matcher — skip API routes, Next internals, and static assets
// ---------------------------------------------------------------------------

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)'],
};
