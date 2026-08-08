import { getCurrentUser } from '@/lib/auth';
import Header from './components/Header';
import Footer from './components/Footer';
import Link from 'next/link';

export default async function HomePage() {
    const user = await getCurrentUser();

    return (
        <div className="min-h-screen bg-black text-white flex flex-col justify-between font-mono">
            <Header user={user} />

            {/* Hero Section */}
            <main className="flex-1 max-w-7xl mx-auto px-6 py-20 w-full flex flex-col justify-center items-center text-center">
                <div className="inline-block px-3 py-1 bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 tracking-widest uppercase mb-8">
          DIPOLE // MAKERS STUDIO
                </div>

                <h1 className="text-4xl md:text-6xl font-bold tracking-tighter text-white max-w-3xl leading-tight mb-6">
          WHERE VISUAL THINKING AND IMAGINATION WORKS BEST
                </h1>

                <p className="text-zinc-400 text-sm md:text-base max-w-2xl leading-relaxed mb-10">
          A modern Next.js starter featuring Sequelize SQLite ORM, JWT Cookie Authentication, and custom dark monotone Tailwind styling.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                        href={user ? "/dashboard" : "/login"}
                        className="px-8 py-3 bg-white text-black font-semibold text-xs tracking-widest uppercase hover:bg-zinc-200 transition-colors"
                    >
            EXPLORE WORKSPACE
                    </Link>
                    <Link
                        href="/resources"
                        className="px-8 py-3 bg-black border border-zinc-800 text-white font-semibold text-xs tracking-widest uppercase hover:border-zinc-500 transition-colors"
                    >
            LEARN TO THINK
                    </Link>
                </div>

                {/* Wireframe Hero Mockup */}
                <div className="mt-16 w-full max-w-4xl border border-zinc-800 bg-zinc-950 p-8 rounded relative overflow-hidden">
                    <div className="flex justify-between items-center text-xs text-zinc-500 border-b border-zinc-900 pb-4 mb-6">
                        <span>OPERATION: WORK HOURS</span>
                        <span>STATUS: ACTIVE</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="border border-zinc-900 bg-zinc-900/40 p-4 rounded text-left">
                            <div className="w-12 h-12 rounded-full border border-green-500/50 flex items-center justify-center mb-4">
                                <div className="w-6 h-6 rounded-full border border-green-400"></div>
                            </div>
                            <h3 className="font-bold text-sm text-zinc-200 mb-1">SEQUELIZE DB</h3>
                            <p className="text-xs text-zinc-500">Integrated SQLite with syncable models and User schema.</p>
                        </div>

                        <div className="border border-zinc-900 bg-zinc-900/40 p-4 rounded text-left">
                            <div className="w-12 h-12 rounded-full border border-yellow-500/50 flex items-center justify-center mb-4">
                                <div className="w-6 h-6 rounded-full border border-yellow-400"></div>
                            </div>
                            <h3 className="font-bold text-sm text-zinc-200 mb-1">NEXT.JS ROUTES</h3>
                            <p className="text-xs text-zinc-500">REST API routes for register, login, logout, and user profile.</p>
                        </div>

                        <div className="border border-zinc-900 bg-zinc-900/40 p-4 rounded text-left">
                            <div className="w-12 h-12 rounded-full border border-red-500/50 flex items-center justify-center mb-4">
                                <div className="w-6 h-6 rounded-full border border-red-400"></div>
                            </div>
                            <h3 className="font-bold text-sm text-zinc-200 mb-1">TAILWIND STYLING</h3>
                            <p className="text-xs text-zinc-500">Dark aesthetic with clean typography and interactive states.</p>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}