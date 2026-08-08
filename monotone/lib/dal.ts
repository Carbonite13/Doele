/**
 * lib/dal.ts  —  Data Access Layer
 *
 * Centralises session verification and authorised data fetching.
 * Import `verifySession` in Route Handlers and `requireSession` in
 * Server Components that must be behind auth.
 *
 * Rule: this file MUST remain server-only. Never import from a Client Component.
 */

import 'server-only';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/lib/config';
import { verifyToken, type TokenPayload } from '@/lib/auth';
import { initDb, User } from '@/lib/db';

// ---------------------------------------------------------------------------
// Session verification
// ---------------------------------------------------------------------------

/**
 * Reads the session cookie and returns the verified payload.
 * Returns `null` if the cookie is absent or the token is invalid/expired.
 * Does NOT redirect — safe to use in API Route Handlers.
 */
export async function verifySession(): Promise<TokenPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    return verifyToken(token);
}

/**
 * Like `verifySession` but redirects to `/login` on failure.
 * Use in Server Components / Server Actions where a redirect is appropriate.
 */
export async function requireSession(): Promise<TokenPayload> {
    const session = await verifySession();
    if (!session) redirect('/login');
    return session;
}

// ---------------------------------------------------------------------------
// Authorised data fetchers
// ---------------------------------------------------------------------------

/**
 * Returns the full User record for the currently authenticated user,
 * or `null` if the session is invalid or the user no longer exists in the DB.
 * Only exposes safe fields (id, email, name, createdAt).
 */
export async function getAuthenticatedUser(): Promise<{
  id: number;
  email: string;
  name: string;
  createdAt: Date;
} | null> {
    const session = await verifySession();
    if (!session) return null;

    await initDb();
    const user = await User.findByPk(session.userId, {
        attributes: ['id', 'email', 'name', 'createdAt'],
    });

    if (!user) return null;

    return {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
    };
}
