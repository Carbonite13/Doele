import { getCurrentUser } from '@/lib/auth';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Link from 'next/link';

export default async function DashboardPage() {
    const user = await getCurrentUser();

    return (
        <div className="min-h-screen bg-black text-white flex flex-col justify-between font-mono">
            <Header user={user} />

            <main className="max-w-7xl mx-auto px-6 py-12 w-full flex-1">
                {/* Operation banner */}
                <div className="border border-zinc-800 bg-zinc-950 p-6 rounded mb-8">
                    <div className="text-xs text-zinc-500 tracking-widest uppercase mb-1">
            OPERATION: WORK HOURS & LAB TRAFFIC
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
            WELCOME BACK, {user?.name || user?.email || 'OPERATOR'}
                    </h1>
                    <p className="text-sm text-zinc-400">
            System status operational. Database connection active via Sequelize SQLite.
                    </p>
                </div>

                {/* Dashboard Grid & Analytics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {/* Card 1 */}
                    <div className="border border-zinc-800 bg-zinc-950/60 p-6 rounded">
                        <div className="text-xs text-zinc-500 tracking-widest mb-4">LAB TRAFFIC</div>
                        <div className="flex items-end gap-2 h-28 mb-4">
                            <div className="w-1/5 bg-zinc-800 h-[40%]"></div>
                            <div className="w-1/5 bg-zinc-700 h-[60%]"></div>
                            <div className="w-1/5 bg-white h-[85%]"></div>
                            <div className="w-1/5 bg-zinc-800 h-[30%]"></div>
                            <div className="w-1/5 bg-white h-[100%]"></div>
                        </div>
                        <div className="text-3xl font-bold text-white mb-1">234.6 Hrs</div>
                        <div className="text-xs text-zinc-500">TODAY 2Hrs</div>
                    </div>

                    {/* Card 2 */}
                    <div className="border border-zinc-800 bg-zinc-950/60 p-6 rounded">
                        <div className="text-xs text-zinc-500 tracking-widest mb-4">RISK MONITORING</div>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                                    <span>EXPOSURE INDEX</span>
                                    <span>0.24</span>
                                </div>
                                <div className="w-full bg-zinc-900 h-2 rounded overflow-hidden">
                                    <div className="bg-white h-full w-[24%]"></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                                    <span>SYSTEM LATENCY</span>
                                    <span>12ms</span>
                                </div>
                                <div className="w-full bg-zinc-900 h-2 rounded overflow-hidden">
                                    <div className="bg-zinc-400 h-full w-[12%]"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Session info */}
                    <div className="border border-zinc-800 bg-zinc-950/60 p-6 rounded flex flex-col justify-between">
                        <div>
                            <div className="text-xs text-zinc-500 tracking-widest mb-4">ACTIVE SESSION</div>
                            <div className="space-y-2 text-xs text-zinc-300">
                                <div className="flex justify-between border-b border-zinc-900 py-1">
                                    <span className="text-zinc-500">User ID</span>
                                    <span>{user?.userId || 'GUEST'}</span>
                                </div>
                                <div className="flex justify-between border-b border-zinc-900 py-1">
                                    <span className="text-zinc-500">Email</span>
                                    <span className="truncate max-w-[150px]">{user?.email || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between border-b border-zinc-900 py-1">
                                    <span className="text-zinc-500">Auth Method</span>
                                    <span>Sequelize / JWT Cookie</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-zinc-900">
                            {user ? (
                                <form action="/api/auth/logout" method="POST">
                                    <button
                                        type="submit"
                                        className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-semibold rounded transition-colors"
                                    >
                    TERMINATE SESSION (LOGOUT)
                                    </button>
                                </form>
                            ) : (
                                <Link
                                    href="/login"
                                    className="block text-center w-full py-2 bg-white text-black text-xs font-semibold rounded hover:bg-zinc-200 transition-colors"
                                >
                  AUTHENTICATE NOW
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Operational Matrix Grid */}
                <div className="border border-zinc-800 bg-zinc-950 p-6 rounded">
                    <div className="text-xs text-zinc-500 tracking-widest mb-4">SYSTEM LOGS & SCHEDULER</div>
                    <div className="grid grid-cols-2 md:grid-cols-7 gap-3 text-center text-xs">
                        {['14:05', '11:11', '11:11', '11:11', '11:11', '12:50', '11:11'].map((time, idx) => (
                            <div key={idx} className="bg-zinc-900/80 border border-zinc-800 py-3 rounded text-zinc-300">
                                {time}
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
