import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { initDb, User } from '@/lib/db';

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }

    await initDb();
    const user = await User.findByPk(session.userId, {
      attributes: ['id', 'email', 'name', 'createdAt'],
    });

    if (!user) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 404 });
    }

    return NextResponse.json({ authenticated: true, user });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
