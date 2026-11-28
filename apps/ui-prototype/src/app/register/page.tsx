'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [fromWa, setFromWa] = useState(true);
  const [role, setRole] = useState<'CUSTOMER' | 'PARTNER'>('CUSTOMER');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromWa) {
      alert('Registrasi & Verifikasi WhatsApp berhasil! Mengarahkan kembali ke chat Rora AI di WhatsApp...');
    }
    router.push(role === 'PARTNER' ? '/partner' : '/dashboard');
  };

  return (
    <div className="bg-soft-gray min-h-[80vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-sm">
        <div className="md:col-span-5 bg-charcoal text-white p-8 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta">
              WhatsApp-to-Web Onboarding
            </span>
            <h1 className="text-2xl font-extrabold uppercase mt-2">Buat Akun Aurora</h1>
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              Daftarkan nomor WhatsApp Anda untuk mengakses Rora AI Concierge tanpa batas dan menerima E-Ticket otomatis.
            </p>
          </div>
          <label className="mt-6 p-3.5 rounded-2xl bg-charcoal-dark border border-slate-700 flex items-center gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={fromWa}
              onChange={(e) => setFromWa(e.target.checked)}
              className="accent-terracotta"
            />
            <span>Simulasi datang dari link WhatsApp (<code>?wa_token=...</code>)</span>
          </label>
        </div>

        <form onSubmit={handleRegister} className="md:col-span-7 p-8 md:p-10 space-y-4">
          {fromWa && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              <strong>Sesi WhatsApp Terdeteksi:</strong> Nomor WA Anda akan otomatis ditautkan setelah mendaftar.
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-soft-gray text-xs font-bold">
            <button
              type="button"
              onClick={() => setRole('CUSTOMER')}
              className={`py-2 rounded-full transition ${
                role === 'CUSTOMER' ? 'bg-charcoal text-white' : 'text-slate-500'
              }`}
            >
              Daftar sebagai Penyewa
            </button>
            <button
              type="button"
              onClick={() => setRole('PARTNER')}
              className={`py-2 rounded-full transition ${
                role === 'PARTNER' ? 'bg-charcoal text-white' : 'text-slate-500'
              }`}
            >
              Daftar sebagai Partner Venue
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              placeholder="Contoh: Made Wijaya"
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Email</label>
              <input
                type="email"
                required
                placeholder="made@email.com"
                className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Nomor WhatsApp</label>
              <input
                type="tel"
                required
                defaultValue="081234567890"
                className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="Minimal 8 karakter"
              className="w-full px-4 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold transition"
          >
            {fromWa ? 'Daftar & Kembali ke WhatsApp AI' : 'Daftar Sekarang'}
          </button>

          <p className="text-xs text-slate-500 text-center">
            Sudah punya akun?{' '}
            <Link href="/login" className="font-bold text-terracotta hover:underline">
              Masuk di sini
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}