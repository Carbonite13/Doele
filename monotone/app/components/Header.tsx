import Link from 'next/link';

interface HeaderProps {
  user?: { email: string; name?: string } | null;
}

export default function Header({ user }: HeaderProps) {
    return (
        <header className="border-b border-zinc-800 bg-black/80 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* Brand */}
                <Link href="/" className="flex items-center gap-2">
                    <span className="font-bold text-xl tracking-widest text-white uppercase">DIPOLE //</span>
                </Link>

                {/* Navigation */}
                <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-wider text-zinc-400">
                    <Link href="/dashboard" className="hover:text-white transition-colors">DASHBOARD</Link>
                    <Link href="/resources" className="hover:text-white transition-colors">RESOURCES</Link>
                    <Link href="/pricing" className="hover:text-white transition-colors">PRICING</Link>
                </nav>

                {/* Auth Buttons */}
                <div className="flex items-center gap-4 text-xs font-mono">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <span className="text-zinc-400">{user.email}</span>
                            <Link
                                href="/dashboard"
                                className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 text-white rounded hover:border-zinc-500 transition-colors"
                            >
                WORKSPACE
                            </Link>
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-zinc-400 hover:text-white transition-colors"
                            >
                SIGN IN
                            </Link>
                            <Link
                                href="/login?tab=register"
                                className="px-4 py-2 bg-white text-black font-semibold tracking-wide rounded hover:bg-zinc-200 transition-colors"
                            >
                START FREE
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
