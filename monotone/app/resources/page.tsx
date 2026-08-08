import { getCurrentUser } from '@/lib/auth';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default async function ResourcesPage() {
    const user = await getCurrentUser();

    const tools = [
        { title: 'DATABASE ORM', desc: 'Sequelize configuration with SQLite database initialization.' },
        { title: 'AUTHENTICATION', desc: 'Secure bcrypt password hashing and JWT token handling.' },
        { title: 'NEXT.JS API ROUTES', desc: 'App router API handlers for POST /login and POST /register.' },
        { title: 'MIDDLEWARE & HELPERS', desc: 'Reusable authentication helpers and server components.' },
        { title: 'DARK DESIGN SYSTEM', desc: 'Tailwind dark theme UI with sleek border grids.' },
        { title: 'REACTIVE FORMS', desc: 'Client components with error handling and loading feedback.' },
    ];

    return (
        <div className="min-h-screen bg-black text-white flex flex-col justify-between font-mono">
            <Header user={user} />

            <main className="max-w-7xl mx-auto px-6 py-12 w-full flex-1">
                <div className="border-b border-zinc-900 pb-8 mb-12">
                    <h1 className="text-3xl font-bold tracking-widest uppercase mb-4">RESOURCES // BASE DOCUMENTATION</h1>
                    <p className="text-zinc-400 text-sm max-w-2xl">
            Overview of the base architecture, Sequelize models, and Next.js authentication flow.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                    {tools.map((item, i) => (
                        <div key={i} className="border border-zinc-800 bg-zinc-950 p-6 rounded hover:border-zinc-700 transition-colors">
                            <div className="w-16 h-16 border border-zinc-800 rounded flex items-center justify-center mb-6">
                                <div className="w-8 h-8 rounded-full border border-green-500"></div>
                            </div>
                            <h3 className="font-bold text-sm text-zinc-200 tracking-wider mb-2">{item.title}</h3>
                            <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>

                {/* Documentation Content */}
                <div className="border border-zinc-800 bg-zinc-950 p-8 rounded space-y-6 text-sm text-zinc-300">
                    <h2 className="text-xl font-bold text-white tracking-widest">ARCHITECTURE OVERVIEW</h2>
                    <p className="leading-relaxed">
            The project uses <strong>Next.js App Router</strong> for pages and API endpoints. <strong>Sequelize</strong> handles database management with SQLite storage (`database.sqlite`). <strong>bcryptjs</strong> hashes passwords securely before persisting them to the SQLite database.
                    </p>
                    <div className="bg-zinc-900 p-4 rounded border border-zinc-800 text-xs font-mono">
                        <code>
              app/api/auth/login/route.ts → Validates credentials & sets HTTP-only auth_token cookie.<br />
              app/api/auth/register/route.ts → Creates User in DB via Sequelize.<br />
              lib/db.ts → Sequelize connection & User model definition.
                        </code>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
