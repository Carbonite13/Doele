'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function AuthForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [mode, setMode] = useState<'signin' | 'register'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (searchParams.get('tab') === 'register') {
            setMode('register');
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const endpoint = mode === 'signin' ? '/api/auth/login' : '/api/auth/register';
        const payload = mode === 'signin' ? { email, password } : { email, password, name };

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Authentication failed');
            }

            router.push('/dashboard');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white flex flex-col justify-between font-mono">
            {/* Top bar */}
            <header className="px-8 py-6 flex justify-between items-center border-b border-zinc-900">
                <Link href="/" className="text-xl font-bold tracking-widest uppercase">
          DIPOLE
                </Link>
                <nav className="hidden md:flex gap-6 text-xs text-zinc-400">
                    <Link href="/" className="hover:text-white">Platform</Link>
                    <Link href="/dashboard" className="hover:text-white">Dashboards</Link>
                    <Link href="/resources" className="hover:text-white">Resources</Link>
                </nav>
            </header>

            {/* Main Login/Register layout */}
            <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                {/* Left Side: Isometric/Wireframe Icon Placeholder */}
                <div className="flex flex-col items-center justify-center p-12 border border-zinc-900 rounded bg-zinc-950/40 relative min-h-[360px]">
                    <div className="w-48 h-48 border border-zinc-700 flex items-center justify-center relative transform rotate-6 hover:rotate-0 transition-transform duration-500">
                        <div className="w-32 h-32 border border-zinc-500 flex items-center justify-center">
                            <div className="w-16 h-16 border border-white"></div>
                        </div>
                        {/* Corner wireframe markers */}
                        <span className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-white"></span>
                        <span className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-white"></span>
                        <span className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-white"></span>
                        <span className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-white"></span>
                    </div>
                    <p className="mt-8 text-zinc-500 text-xs tracking-widest uppercase">OPERATIONAL NODE // AUTH SYSTEM</p>
                </div>

                {/* Right Side: Dark Authentication Box */}
                <div className="border border-zinc-800 bg-zinc-950 p-8 md:p-10 rounded-sm shadow-2xl">
                    {/* Tab Switcher */}
                    <div className="flex border-b border-zinc-800 mb-8 text-xs font-bold tracking-wider">
                        <button
                            onClick={() => setMode('signin')}
                            className={`flex-1 py-3 text-center transition-colors ${
                                mode === 'signin'
                                    ? 'border-b-2 border-white text-white'
                                    : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
              SIGN IN
                        </button>
                        <button
                            onClick={() => setMode('register')}
                            className={`flex-1 py-3 text-center transition-colors ${
                                mode === 'register'
                                    ? 'border-b-2 border-white text-white'
                                    : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
              REGISTER
                        </button>
                    </div>

                    {error && (
                        <div className="mb-6 p-3 bg-red-950/50 border border-red-800 text-red-300 text-xs rounded">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {mode === 'register' && (
                            <div>
                                <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">
                  FULL NAME
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="JOHN DOE"
                                    className="w-full bg-zinc-900/80 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">
                E-MAIL ADDRESS
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="USER@DOMAIN.COM"
                                className="w-full bg-zinc-900/80 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-widest text-zinc-400 mb-2">
                PASSWORD
                            </label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-zinc-900/80 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-white text-black font-semibold text-xs tracking-widest uppercase hover:bg-zinc-200 transition-colors disabled:opacity-50"
                        >
                            {loading ? 'PROCESSING...' : mode === 'signin' ? 'INITIATE SESSION' : 'CREATE ACCOUNT'}
                        </button>
                    </form>

                    {/* Social Auth Mock */}
                    <div className="mt-8 pt-6 border-t border-zinc-900 text-center">
                        <span className="text-[10px] text-zinc-600 tracking-widest uppercase block mb-4">
              EXTERNAL HANDSHAKE
                        </span>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                            <button className="py-2.5 border border-zinc-800 hover:border-zinc-600 text-zinc-300 transition-colors">
                GITHUB
                            </button>
                            <button className="py-2.5 border border-zinc-800 hover:border-zinc-600 text-zinc-300 transition-colors">
                GOOGLE
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="px-8 py-6 text-center text-zinc-600 text-[10px] tracking-widest border-t border-zinc-900 flex justify-between items-center">
                <span>© 2026 DIPOLE MAKERS STUDIO</span>
                <div className="flex gap-4">
                    <Link href="/">LEGAL</Link>
                    <Link href="/">PRIVACY</Link>
                    <Link href="/">TERMS</Link>
                </div>
            </footer>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center font-mono">LOADING...</div>}>
            <AuthForm />
        </Suspense>
    );
}
