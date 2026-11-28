'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { type BookingStatus } from '@/data/mockData';

interface CustomerBooking {
  id: string;
  bookingCode: string;
  spaceName: string;
  venueName: string;
  date: string;
  slots: string;
  totalPrice: number;
  status: BookingStatus;
}

export default function CustomerDashboardPage() {
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 48);
  const [proofFile, setProofFile] = useState<string>('');
  const [bookings, setBookings] = useState<CustomerBooking[]>([
    {
      id: 'bk-101',
      bookingCode: 'AUR-2026-8841',
      spaceName: 'Bima Executive Boardroom',
      venueName: 'Aurora Hub Renon',
      date: '29 Nov 2026',
      slots: '10:00 - 12:00 (2 Jam)',
      totalPrice: 300000,
      status: 'PENDING_PAYMENT',
    },
    {
      id: 'bk-102',
      bookingCode: 'AUR-2026-8802',
      spaceName: 'Nakula Acoustic & Recording Studio',
      venueName: 'Nakula Soundlab Bali',
      date: '27 Nov 2026',
      slots: '15:00 - 17:00 (2 Jam)',
      totalPrice: 190000,
      status: 'CONFIRMED',
    },
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleConfirmPayment = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'CONFIRMED' } : b))
    );
  };

  return (
    <div className="bg-soft-gray min-h-screen py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
              Dashboard Penyewa (CUSTOMER)
            </span>
            <h1 className="text-2xl font-extrabold text-charcoal mt-0.5">
              Reservasi &amp; E-Ticket Saya
            </h1>
          </div>
          <Link
            href="/spaces"
            className="px-5 py-2.5 rounded-full bg-charcoal text-white text-xs font-bold hover:bg-charcoal-dark transition self-start"
          >
            + Booking Ruangan Baru
          </Link>
        </div>

        <div className="space-y-5">
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-xs space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-extrabold text-slate-400">{bk.bookingCode}</span>
                    {bk.status === 'PENDING_PAYMENT' ? (
                      <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase">
                        ● Menunggu Pembayaran ({formatTimer(secondsLeft)})
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                        ✓ Confirmed • E-Ticket Aktif
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-charcoal mt-1">{bk.spaceName}</h2>
                  <p className="text-xs text-slate-500">
                    {bk.venueName} • {bk.date} • <strong>{bk.slots}</strong>
                  </p>
                </div>

                <div className="md:text-right">
                  <div className="text-[11px] text-slate-400">Total Pembayaran</div>
                  <div className="text-xl font-extrabold text-charcoal">
                    Rp {bk.totalPrice.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {bk.status === 'PENDING_PAYMENT' ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-soft-gray p-4 rounded-xl">
                  <div className="md:col-span-6 text-xs space-y-1">
                    <div className="font-bold text-charcoal">
                      Transfer BCA 8810-4421-90 (a.n. Aurora Time Space)
                    </div>
                    <p className="text-slate-500">
                      Slot terkunci selama 15 menit. Unggah bukti bayar atau gunakan simulasi Sandbox.
                    </p>
                    <input
                      type="file"
                      onChange={(e) => setProofFile(e.target.files?.[0]?.name ?? 'bukti-transfer.jpg')}
                      className="mt-2 block text-[11px] text-slate-600"
                    />
                  </div>
                  <div className="md:col-span-6 flex flex-wrap md:justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleConfirmPayment(bk.id)}
                      className="px-5 py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold transition cursor-pointer"
                    >
                      {proofFile ? `Kirim Bukti (${proofFile})` : 'Bayar Instan (Sandbox)'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200 p-4 rounded-xl text-xs">
                  <div className="text-emerald-900">
                    <strong>E-Ticket Terbit:</strong> Tunjukkan kode{' '}
                    <code className="px-1.5 py-0.5 bg-white rounded font-bold">{bk.bookingCode}</code>{' '}
                    ke resepsionis venue saat check-in. Notifikasi juga telah dikirim ke WhatsApp Anda.
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-charcoal text-white font-bold text-[11px] self-start">
                    QR Check-In Siap
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}