import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { initDb, User } from '@/lib/db';
import { verifySession } from '@/lib/dal';
import { PASSWORD_MIN_LENGTH, BCRYPT_ROUNDS } from '@/lib/config';

/**
 * POST /api/auth/password
 *
 * Authenticated endpoint to change the current user's password.
 *
 * Request body:
 *   { currentPassword: string, newPassword: string }
 *
 * Responses:
 *   200 — password updated successfully
 *   400 — missing fields or new password too short
 *   401 — not authenticated or wrong current password
 *   500 — internal error
 */
export async function POST(req: NextRequest) {
    try {
        // --- Auth check ---
        const session = await verifySession();
        if (!session) {
            return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
        }

        const body = await req.json();
        const { currentPassword, newPassword } = body ?? {};

        // --- Input validation ---
        if (!currentPassword || !newPassword) {
            return NextResponse.json(
                { error: 'currentPassword and newPassword are required' },
                { status: 400 }
            );
        }

        if (typeof newPassword !== 'string' || newPassword.length < PASSWORD_MIN_LENGTH) {
            return NextResponse.json({
                error: `New password must be at least ${PASSWORD_MIN_LENGTH} characters`,
                status: 400
            });
        }

        // --- Verify current password ---
        await initDb();
        const user = await User.findByPk(session.userId);
        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 401 }
            );
        }

        const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!isCurrentValid) {
            return NextResponse.json(
                { error: 'Current password is incorrect' },
                { status: 401 }
            );
        }

        // --- Update password ---
        const newHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
        await user.update({ passwordHash: newHash });

        return NextResponse.json({
            success: true,
            message: 'Password updated successfully'
        }, { status: 200 });

    } catch (error: any) {
        console.error('[password]', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
