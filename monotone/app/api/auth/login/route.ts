import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { initDb, User } from '@/lib/db';
import { generateToken, buildCookieOptions } from '@/lib/auth';
import { SESSION_COOKIE } from '@/lib/config';

export async function POST(req: NextRequest) {
    try {
        await initDb();
        const body = await req.json();
        const { email, password } = body ?? {};

        // --- Input validation ---
        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { error: 'Invalid email format' },
                { status: 400 }
            );
        }

        // --- Credential verification ---
        // Generic error message to avoid user enumeration
        const invalidMsg = 'Invalid email or password';

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return NextResponse.json({ error: invalidMsg }, { status: 401 });
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            return NextResponse.json({ error: invalidMsg }, { status: 401 });
        }

        const token = generateToken({
            userId: user.id,
            email: user.email,
            name: user.name,
        });

        const response = NextResponse.json(
            { success: true, user: { id: user.id, email: user.email, name: user.name } },
            { status: 200 }
        );

        response.cookies.set(SESSION_COOKIE, token, buildCookieOptions());
        return response;
    } catch (error: any) {
        console.error('[login]', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
