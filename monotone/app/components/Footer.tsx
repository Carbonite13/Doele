import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="border-t border-zinc-900 bg-black text-zinc-500 py-12 px-6 font-mono text-xs">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
                <div className="md:col-span-1 space-y-3">
                    <div className="text-white font-bold text-sm tracking-wider">DIPOLE //</div>
                    <p className="text-zinc-600">© 2026 DIPOLE MAKERS STUDIO. ALL RIGHTS RESERVED.</p>
                </div>

                <div>
                    <h4 className="text-zinc-300 font-semibold mb-3 tracking-widest">PRODUCT</h4>
                    <ul className="space-y-2">
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Overview</Link></li>
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Features</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-zinc-300 font-semibold mb-3 tracking-widest">PLATFORM</h4>
                    <ul className="space-y-2">
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Architecture</Link></li>
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Security</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-zinc-300 font-semibold mb-3 tracking-widest">COMPANY</h4>
                    <ul className="space-y-2">
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">About</Link></li>
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Careers</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-zinc-300 font-semibold mb-3 tracking-widest">LEGAL</h4>
                    <ul className="space-y-2">
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Privacy Policy</Link></li>
                        <li><Link href="/" className="hover:text-zinc-300 transition-colors">Terms of Service</Link></li>
                    </ul>
                </div>
            </div>
        </footer>
    );
}
