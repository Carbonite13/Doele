import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession, getAuthenticatedUser } from '@/lib/dal';
import { rotateTokenIfNeeded, buildCookieOptions } from '@/lib/auth';
import { SESSION_COOKIE } from '@/lib/config';

export async function GET() {
    try {
    // Verify session (uses DAL)
        const session = await verifySession();
        if (!session) {
            return NextResponse.json(
                { authenticated: false, user: null },
                { status: 401 }
            );
        }

        // Fetch safe user fields from DB
        const user = await getAuthenticatedUser();
        if (!user) {
            return NextResponse.json(
                { authenticated: false, user: null },
                { status: 404 }
            );
        }

        const response = NextResponse.json(
            { authenticated: true, user },
            { status: 200 }
        );

        // --- Silent token rotation ---
        // If the current token is near expiry, issue a fresh one transparently.
        const cookieStore = await cookies();
        const currentToken = cookieStore.get(SESSION_COOKIE)?.value;
        if (currentToken) {
            const rotation = rotateTokenIfNeeded(currentToken);
            if (rotation.rotated) {
                response.cookies.set(SESSION_COOKIE, rotation.token, buildCookieOptions());
            }
        }

        return response;
    } catch (error: any) {
        console.error('[me]', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
