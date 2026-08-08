/**
 * lib/auth.ts
 *
 * JWT helpers for token generation, verification, and rotation.
 * All configuration is sourced from lib/config.ts.
 */

import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import {
    JWT_SECRET,
    SESSION_COOKIE,
    TOKEN_TTL_S,
    TOKEN_ROTATION_WINDOW_S,
    IS_PRODUCTION,
} from '@/lib/config';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TokenPayload {
  userId: number;
  email: string;
  name?: string;
}

/** Full decoded JWT including standard claims. */
interface DecodedToken extends TokenPayload {
  iat: number;
  exp: number;
}

// ---------------------------------------------------------------------------
// Core helpers
// ---------------------------------------------------------------------------

/** Signs a new JWT valid for TOKEN_TTL_S seconds. */
export function generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL_S });
}

/**
 * Verifies a JWT and returns the payload, or `null` if invalid/expired.
 * Returns the full decoded token including `iat` and `exp`.
 */
export function verifyToken(token: string): DecodedToken | null {
    try {
        return jwt.verify(token, JWT_SECRET) as DecodedToken;
    } catch {
        return null;
    }
}

// ---------------------------------------------------------------------------
// Token rotation
// ---------------------------------------------------------------------------

/**
 * Inspects the token's remaining lifetime. If the token is valid and within
 * TOKEN_ROTATION_WINDOW_S seconds of expiry, issues a brand-new token with a
 * fresh expiry (token rotation). Returns `{ rotated: true, token }` when a
 * new token was issued, or `{ rotated: false, token: null }` otherwise.
 */
export function rotateTokenIfNeeded(
    token: string
): { rotated: true; token: string } | { rotated: false; token: null } {
    const decoded = verifyToken(token);
    if (!decoded) return { rotated: false, token: null };

    const nowS = Math.floor(Date.now() / 1000);
    const secondsUntilExpiry = decoded.exp - nowS;

    if (secondsUntilExpiry <= TOKEN_ROTATION_WINDOW_S) {
        const fresh = generateToken({
            userId: decoded.userId,
            email: decoded.email,
            name: decoded.name,
        });
        return { rotated: true, token: fresh };
    }

    return { rotated: false, token: null };
}

// ---------------------------------------------------------------------------
// Cookie helpers
// ---------------------------------------------------------------------------

/**
 * Cookie options shared across all auth cookie writes.
 * Uses the central IS_PRODUCTION flag so the secure flag
 * is never accidentally hardcoded.
 */
export function buildCookieOptions(maxAgeS = TOKEN_TTL_S) {
    return {
        httpOnly: true,
        secure: IS_PRODUCTION,
        sameSite: 'lax' as const,
        path: '/',
        maxAge: maxAgeS,
    };
}

// ---------------------------------------------------------------------------
// Session reader (server components / route handlers)
// ---------------------------------------------------------------------------

/**
 * Reads the auth cookie and returns the decoded payload, or `null` if absent
 * or invalid. Does NOT perform DB lookups — use `lib/dal.ts` for that.
 */
export async function getCurrentUser(): Promise<TokenPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    return verifyToken(token);
}
