import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken, generateToken, buildCookieOptions } from '@/lib/auth';
import { SESSION_COOKIE } from '@/lib/config';

/**
 * POST /api/auth/refresh
 *
 * Explicit token rotation endpoint. Reads the current auth cookie, verifies
 * it (even if near-expiry), and issues a brand-new token with a full fresh
 * expiry — completing the rotation cycle.
 *
 * Returns 401 if the cookie is absent or the token is already invalid/expired.
 */
export async function POST() {
    try {
        const cookieStore = await cookies();
        const currentToken = cookieStore.get(SESSION_COOKIE)?.value;

        if (!currentToken) {
            return NextResponse.json(
                { error: 'No active session' },
                { status: 401 }
            );
        }

        const decoded = verifyToken(currentToken);
        if (!decoded) {
            return NextResponse.json(
                { error: 'Session expired or invalid — please log in again' },
                { status: 401 }
            );
        }

        // Issue a completely fresh token (token rotation)
        const freshToken = generateToken({
            userId: decoded.userId,
            email: decoded.email,
            name: decoded.name,
        });

        const response = NextResponse.json(
            {
                success: true,
                message: 'Token rotated successfully',
                user: { id: decoded.userId, email: decoded.email, name: decoded.name },
            },
            { status: 200 }
        );

        response.cookies.set(SESSION_COOKIE, freshToken, buildCookieOptions());
        return response;
    } catch (error: any) {
        console.error('[refresh]', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
