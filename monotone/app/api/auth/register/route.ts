import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { initDb, User } from '@/lib/db';
import { generateToken, buildCookieOptions } from '@/lib/auth';
import { SESSION_COOKIE, PASSWORD_MIN_LENGTH, BCRYPT_ROUNDS } from '@/lib/config';

export async function POST(req: NextRequest) {
    try {
        await initDb();
        const body = await req.json();
        const { email, password, name } = body ?? {};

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

        if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
            return NextResponse.json(
                { error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters` },
                { status: 400 }
            );
        }

        // --- Duplicate check ---
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return NextResponse.json(
                { error: 'An account with this email already exists' },
                { status: 409 }
            );
        }

        // --- Create user ---
        const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        const user = await User.create({
            email,
            passwordHash,
            name: name ?? '',
        });

        const token = generateToken({
            userId: user.id,
            email: user.email,
            name: user.name,
        });

        const response = NextResponse.json(
            { success: true, user: { id: user.id, email: user.email, name: user.name } },
            { status: 201 }
        );

        response.cookies.set(SESSION_COOKIE, token, buildCookieOptions());
        return response;
    } catch (error: any) {
        console.error('[register]', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
