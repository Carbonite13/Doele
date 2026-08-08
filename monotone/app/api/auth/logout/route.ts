import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/config';

export async function POST() {
    const response = NextResponse.json(
        { success: true, message: 'Logged out successfully' },
        { status: 200 }
    );

    // Clear the auth cookie by setting it to expire immediately
    response.cookies.set(SESSION_COOKIE, '', {
        httpOnly: true,
        expires: new Date(0),
        path: '/',
    });

    return response;
}
