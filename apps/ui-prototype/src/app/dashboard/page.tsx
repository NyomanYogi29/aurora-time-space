"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { type BookingStatus } from "@/data/mockData";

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

type DashState = "IDEAL" | "LOADING" | "EMPTY" | "EXPIRED" | "ERROR";

export default function CustomerDashboardPage() {
  const [dashState, setDashState] = useState<DashState>("IDEAL");
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 52);
  const [proofFile, setProofFile] = useState<string>("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [bookings, setBookings] = useState<CustomerBooking[]>([
    {
      id: "bk-101",
      bookingCode: "AUR-2026-8841",
      spaceName: "Bima Executive Boardroom",
      venueName: "Aurora Hub Renon",
      date: "2026-12-05",
      slots: "10:00 - 12:00 (2 Jam)",
      totalPrice: 300000,
      status: "PENDING_PAYMENT",
    },
    {
      id: "bk-102",
      bookingCode: "AUR-2026-8802",
      spaceName: "Nakula Acoustic & Recording Studio",
      venueName: "Nakula Soundlab Bali",
      date: "2026-12-03",
      slots: "15:00 - 17:00 (2 Jam)",
      totalPrice: 190000,
      status: "CONFIRMED",
    },
  ]);

  // Sinkronisasi draft booking dari halaman Detail Ruangan
  useEffect(() => {
    const raw = sessionStorage.getItem("aurora_latest_booking");
    if (!raw) return;

    const timeoutId = setTimeout(() => {
      try {
        const parsed = JSON.parse(raw) as CustomerBooking;
        setBookings((prev) =>
          prev.some((b) => b.bookingCode === parsed.bookingCode)
            ? prev
            : [parsed, ...prev],
        );
        sessionStorage.removeItem("aurora_latest_booking");
      } catch {
        // abaikan jika format tidak valid
      }
    }, 0);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleConfirmPayment = (id: string) => {
    setUploadError(null);
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "CONFIRMED" } : b)),
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setUploadError("Ukuran file melebihi batas maksimal 2 MB.");
      setProofFile("");
      return;
    }
    setUploadError(null);
    setProofFile(file.name);
  };

  const displayedBookings =
    dashState === "EMPTY"
      ? []
      : dashState === "EXPIRED"
        ? bookings.map((b, i) =>
            i === 0 ? { ...b, status: "EXPIRED" as BookingStatus } : b,
          )
        : bookings;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header + 5-State Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary)">
            Reservasi &amp; E-Ticket Saya
          </h1>
          <p className="text-[13px] text-(--text-muted) mt-1">
            Pantau batas waktu pembayaran 15 menit dan unduh kode check-in
            ruangan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-xs">
            {(
              ["IDEAL", "LOADING", "EMPTY", "EXPIRED", "ERROR"] as DashState[]
            ).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setDashState(st)}
                className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer ${
                  dashState === st
                    ? "bg-(--text-primary) text-white"
                    : "text-(--text-secondary) hover:bg-(--bg-subtle)"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <Link
            href="/spaces"
            className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition"
          >
            + Booking Baru
          </Link>
        </div>
      </div>

      {/* 1. LOADING STATE */}
      {dashState === "LOADING" && (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4"
            >
              <div className="h-4 w-48 bg-(--bg-subtle) rounded animate-pulse" />
              <div className="h-6 w-72 bg-(--bg-subtle) rounded animate-pulse" />
              <div className="h-12 w-full bg-(--bg-subtle) rounded-lg animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* 2. ERROR STATE */}
      {dashState === "ERROR" && (
        <div className="p-6 rounded-lg border border-red-200 bg-(--status-danger-bg) text-(--status-danger-text) space-y-3">
          <h3 className="text-base font-semibold">
            Gagal Memuat Riwayat Reservasi
          </h3>
          <p className="text-sm max-w-prose">
            Terjadi gangguan saat menyinkronkan status pembayaran Anda dengan
            server.
          </p>
          <button
            type="button"
            onClick={() => setDashState("IDEAL")}
            className="px-4 py-2 rounded-md bg-(--text-primary) text-white text-xs font-semibold cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      )}

      {/* 3. EMPTY STATE */}
      {dashState !== "LOADING" &&
        dashState !== "ERROR" &&
        displayedBookings.length === 0 && (
          <div className="p-12 rounded-lg border border-(--border-subtle) bg-(--bg-surface) text-center space-y-3">
            <h3 className="text-base font-semibold text-(--text-primary)">
              Belum ada riwayat reservasi
            </h3>
            <p className="text-sm text-(--text-muted) max-w-md mx-auto">
              Anda belum memesan ruangan apa pun. Pilih ruang rapat, coworking,
              atau studio musik untuk memulai.
            </p>
            <div className="pt-2">
              <Link
                href="/spaces"
                className="inline-block px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold"
              >
                Cari Ruangan Sekarang
              </Link>
            </div>
          </div>
        )}

      {/* 4 & 5. IDEAL & EXPIRED STATE */}
      {dashState !== "LOADING" &&
        dashState !== "ERROR" &&
        displayedBookings.length > 0 && (
          <div className="space-y-4">
            {displayedBookings.map((bk) => (
              <div
                key={bk.id}
                className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-(--border-subtle)">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-(--text-muted)">
                        {bk.bookingCode}
                      </span>
                      {bk.status === "PENDING_PAYMENT" && (
                        <span className="px-2.5 py-0.5 rounded-md bg-(--status-warning-bg) text-(--status-warning-text) font-mono-tabular text-xs font-semibold">
                          Menunggu Pembayaran • {formatTimer(secondsLeft)}
                        </span>
                      )}
                      {bk.status === "CONFIRMED" && (
                        <span className="px-2.5 py-0.5 rounded-md bg-(--status-success-bg) text-(--status-success-text) text-xs font-semibold">
                          Confirmed • E-Ticket Aktif
                        </span>
                      )}
                      {bk.status === "EXPIRED" && (
                        <span className="px-2.5 py-0.5 rounded-md bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-semibold">
                          Expired • Slot Dibuka Kembali
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold text-(--text-primary) mt-1.5">
                      {bk.spaceName}
                    </h2>
                    <p className="text-[13px] text-(--text-muted) mt-0.5">
                      {bk.venueName} •{" "}
                      <span className="font-mono-tabular">{bk.date}</span> •{" "}
                      <span className="font-mono-tabular font-medium text-(--text-secondary)">
                        {bk.slots}
                      </span>
                    </p>
                  </div>

                  <div className="md:text-right font-mono-tabular">
                    <div className="text-xs text-(--text-muted)">
                      Total Pembayaran
                    </div>
                    <div className="text-xl font-bold text-(--text-primary)">
                      Rp {bk.totalPrice.toLocaleString("id-ID")}
                    </div>
                  </div>
                </div>

                {bk.status === "PENDING_PAYMENT" && (
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-(--bg-subtle)">
                    <div className="text-xs space-y-1">
                      <div className="font-semibold text-(--text-primary)">
                        Transfer BCA{" "}
                        <span className="font-mono-tabular">8810-4421-90</span>{" "}
                        (a.n. Aurora Time Space)
                      </div>
                      <p className="text-(--text-muted)">
                        Unggah bukti transfer (maks. 2 MB) atau gunakan simulasi
                        Sandbox.
                      </p>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFileChange}
                        className="pt-1 block text-xs text-(--text-secondary)"
                      />
                      {uploadError && (
                        <div className="text-(--status-danger-text) font-medium pt-1">
                          {uploadError}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleConfirmPayment(bk.id)}
                      className="px-4 py-2.5 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition self-start md:self-center cursor-pointer"
                    >
                      {proofFile
                        ? `Kirim Bukti (${proofFile})`
                        : "Bayar Instan (Sandbox)"}
                    </button>
                  </div>
                )}

                {bk.status === "CONFIRMED" && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-(--status-success-bg) text-(--status-success-text) text-xs">
                    <div>
                      <strong>E-Ticket Terbit:</strong> Tunjukkan kode{" "}
                      <code className="font-mono-tabular font-bold underline">
                        {bk.bookingCode}
                      </code>{" "}
                      ke resepsionis venue saat check-in.
                    </div>
                    <span className="px-3 py-1.5 rounded-md bg-(--text-primary) text-white font-semibold self-start">
                      QR Check-In Siap
                    </span>
                  </div>
                )}

                {bk.status === "EXPIRED" && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs">
                    <div>
                      Batas waktu penguncian slot 15 menit telah habis. Jadwal
                      ini telah dibuka kembali untuk umum.
                    </div>
                    <Link
                      href="/spaces"
                      className="px-3.5 py-1.5 rounded-md bg-(--text-primary) text-white font-semibold self-start"
                    >
                      Booking Ulang Slot
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  );
}
