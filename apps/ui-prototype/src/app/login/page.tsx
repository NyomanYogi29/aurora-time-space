'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  return (
    <div className="bg-soft-gray min-h-[80vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-sm">
        <div className="md:col-span-5 bg-charcoal text-white p-8 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta">
              Multi-Role Access (RBAC)
            </span>
            <h1 className="text-2xl font-extrabold uppercase mt-2">Masuk ke Aurora Time Space</h1>
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              Gunakan pintasan peran di bawah untuk menguji tampilan Dashboard Customer, Partner Venue, atau Admin.
            </p>
          </div>
          <div className="mt-8 space-y-2 pt-4 border-t border-slate-700 text-xs">
            <div className="text-[10px] uppercase text-slate-400">Simulasi Login Cepat (RBAC):</div>
            <Link href="/dashboard" className="block py-2 px-3 rounded-xl bg-slate-700/70 hover:bg-slate-700 font-semibold">
              → Masuk sebagai Customer
            </Link>
            <Link href="/partner" className="block py-2 px-3 rounded-xl bg-slate-700/70 hover:bg-slate-700 font-semibold">
              → Masuk sebagai Partner (Pemilik Venue)
            </Link>
            <Link href="/admin" className="block py-2 px-3 rounded-xl bg-slate-700/70 hover:bg-slate-700 font-semibold">
              → Masuk sebagai Admin Platform
            </Link>
          </div>
        </div>

        <form onSubmit={handleLogin} className="md:col-span-7 p-8 md:p-10 space-y-4">
          <h2 className="text-xl font-extrabold text-charcoal">Login Akun</h2>
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Email</label>
            <input
              type="email"
              required
              defaultValue="made@customer.id"
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Password</label>
            <input
              type="password"
              required
              defaultValue="password123"
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold transition"
          >
            Masuk Sekarang
          </button>
          <p className="text-xs text-slate-500 text-center pt-2">
            Belum punya akun?{' '}
            <Link href="/register" className="font-bold text-terracotta hover:underline">
              Daftar Akun Baru
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}