"use client";

import { useState } from "react";
import { CATEGORY_LABELS, MOCK_SPACES } from "@/data/mockData";

type AdminTab = "MODERATION" | "PAYMENTS" | "AI_MODULE" | "MASTER_RBAC";

export default function AdminControlPage() {
  const [tab, setTab] = useState<AdminTab>("MODERATION");

  // 1. Moderasi Listing
  const [queue, setQueue] = useState(
    MOCK_SPACES.filter((s) => s.status === "PENDING_REVIEW").map((s) => ({
      id: s.id,
      name: s.name,
      venue: s.venueName,
      category: CATEGORY_LABELS[s.category],
      price: s.pricePerHour,
      status: "PENDING_REVIEW" as "PENDING_REVIEW" | "APPROVED" | "REJECTED",
    })),
  );

  // 2. Verifikasi Pembayaran Manual
  const [manualPayments, setManualPayments] = useState([
    {
      id: "pay-1",
      bookingCode: "AUR-2026-8841",
      customer: "Made Wijaya (0812-3456-7890)",
      space: "Bima Executive Boardroom",
      amount: 300000,
      proofName: "transfer_bca_8841.jpg",
      status: "WAITING_VERIFY" as "WAITING_VERIFY" | "VERIFIED" | "REJECTED",
    },
  ]);

  // 3. AI Module & Guardrails
  const [systemPrompt, setSystemPrompt] = useState(
    "Kamu adalah Rora, asisten virtual resmi Aurora Time Space. Jawab hanya pertanyaan seputar ketersediaan jadwal, fasilitas, dan tarif sewa Meeting Room, Coworking Space, atau Music Studio. Tolak secara sopan permintaan di luar topik penyewaan ruang.",
  );
  const [promptSaved, setPromptSaved] = useState(false);

  // 4. Master Fasilitas
  const [facilities, setFacilities] = useState([
    "Proyektor / TV 4K",
    "Whiteboard Kaca",
    "Wi-Fi Fiber 300 Mbps",
    "Set Drum Akustik",
    "Ampli Gitar & Bass",
  ]);
  const [newFacility, setNewFacility] = useState("");

  const handleModeration = (id: string, decision: "APPROVED" | "REJECTED") => {
    setQueue((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: decision } : item,
      ),
    );
  };

  const handleVerifyPayment = (
    id: string,
    decision: "VERIFIED" | "REJECTED",
  ) => {
    setManualPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: decision } : p)),
    );
  };

  const handleAddFacility = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacility.trim()) return;
    setFacilities((prev) => [...prev, newFacility.trim()]);
    setNewFacility("");
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-(--border-subtle) flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-medium text-(--text-muted)">
            Platform Governance • Role: ADMIN
          </span>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-0.5">
            Kontrol Sistem, Moderasi &amp; AI Module
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-md bg-(--status-success-bg) text-(--status-success-text) font-mono-tabular font-semibold">
            WA Gateway: CONNECTED
          </span>
        </div>
      </div>

      {/* Navigasi 4 Tab */}
      <div className="flex flex-wrap items-center gap-6 border-b border-(--border-subtle) text-[13px] font-semibold">
        {[
          { id: "MODERATION", label: `Moderasi Listing (${queue.length})` },
          {
            id: "PAYMENTS",
            label: `Verifikasi Transfer (${manualPayments.length})`,
          },
          { id: "AI_MODULE", label: "AI Module & Guardrails" },
          { id: "MASTER_RBAC", label: "Master Fasilitas & RBAC" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AdminTab)}
            className={`pb-3 border-b-2 transition cursor-pointer ${
              tab === t.id
                ? "border-(--accent-primary) text-(--text-primary)"
                : "border-transparent text-(--text-muted) hover:text-(--text-primary)"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MODERASI LISTING */}
      {tab === "MODERATION" && (
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) divide-y divide-(--border-subtle)">
          {queue.length === 0 ? (
            <div className="p-10 text-center text-sm text-(--text-muted)">
              Semua pengajuan ruangan Partner telah diperiksa.
            </div>
          ) : (
            queue.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-(--text-muted)">{item.category}</span>
                    <span>•</span>
                    <span className="font-mono-tabular font-semibold text-(--text-primary)">
                      Rp {item.price.toLocaleString("id-ID")}/jam
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-(--text-primary) mt-1">
                    {item.name}
                  </h2>
                  <p className="text-xs text-(--text-muted)">
                    Partner: {item.venue}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {item.status === "PENDING_REVIEW" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleModeration(item.id, "REJECTED")}
                        className="px-3.5 py-2 rounded-md border border-(--border-subtle) hover:bg-(--status-danger-bg) hover:text-(--status-danger-text) text-xs font-semibold transition cursor-pointer"
                      >
                        Tolak
                      </button>
                      <button
                        type="button"
                        onClick={() => handleModeration(item.id, "APPROVED")}
                        className="px-3.5 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer"
                      >
                        Setujui Tayang
                      </button>
                    </>
                  ) : (
                    <span
                      className={`px-2.5 py-1 rounded-md font-mono-tabular text-xs font-semibold ${
                        item.status === "APPROVED"
                          ? "bg-(--status-success-bg) text-(--status-success-text)"
                          : "bg-(--status-danger-bg) text-(--status-danger-text)"
                      }`}
                    >
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: VERIFIKASI PEMBAYARAN MANUAL */}
      {tab === "PAYMENTS" && (
        <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) divide-y divide-(--border-subtle)">
          {manualPayments.map((pay) => (
            <div
              key={pay.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="font-mono-tabular text-xs font-semibold text-(--text-muted)">
                  {pay.bookingCode} • Bukti:{" "}
                  <span className="underline">{pay.proofName}</span>
                </div>
                <h2 className="text-base font-semibold text-(--text-primary) mt-1">
                  {pay.space}
                </h2>
                <p className="text-xs text-(--text-muted)">
                  Penyewa: {pay.customer} • Nominal:{" "}
                  <span className="font-mono-tabular font-semibold text-(--text-primary)">
                    Rp {pay.amount.toLocaleString("id-ID")}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {pay.status === "WAITING_VERIFY" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleVerifyPayment(pay.id, "REJECTED")}
                      className="px-3.5 py-2 rounded-md border border-(--border-subtle) text-xs font-semibold text-(--status-danger-text) cursor-pointer"
                    >
                      Tolak Bukti
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVerifyPayment(pay.id, "VERIFIED")}
                      className="px-3.5 py-2 rounded-md bg-(--text-primary) text-white text-xs font-semibold cursor-pointer"
                    >
                      Verifikasi Lunas
                    </button>
                  </>
                ) : (
                  <span
                    className={`px-2.5 py-1 rounded-md font-mono-tabular text-xs font-semibold ${
                      pay.status === "VERIFIED"
                        ? "bg-(--status-success-bg) text-(--status-success-text)"
                        : "bg-(--status-danger-bg) text-(--status-danger-text)"
                    }`}
                  >
                    {pay.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: AI MODULE & GUARDRAILS */}
      {tab === "AI_MODULE" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
            <h2 className="text-base font-semibold text-(--text-primary)">
              Persona &amp; System Prompt Rora AI
            </h2>
            <p className="text-xs text-(--text-muted)">
              Instruksi inti yang mengikat perilaku chatbot di Web Drawer dan
              WhatsApp Gateway.
            </p>
            <textarea
              rows={5}
              value={systemPrompt}
              onChange={(e) => {
                setSystemPrompt(e.target.value);
                setPromptSaved(false);
              }}
              className="w-full p-3 text-xs leading-relaxed rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-(--status-success-text)">
                {promptSaved ? "Konfigurasi prompt tersimpan." : ""}
              </span>
              <button
                type="button"
                onClick={() => setPromptSaved(true)}
                className="px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
              >
                Simpan System Prompt
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) divide-y divide-(--border-subtle)">
            <div className="p-4 bg-(--bg-subtle) text-xs font-semibold text-(--text-primary)">
              Log Insiden Guardrails (Off-Topic &amp; No-LLM Gate)
            </div>
            {[
              {
                time: "17:42 WITA",
                channel: "WhatsApp",
                prompt: "Tolong kerjakan soal integral kalkulus nomor 1-5...",
                action: "BLOCKED_OFF_TOPIC",
              },
              {
                time: "16:15 WITA",
                channel: "In-Web Drawer",
                prompt: "Buatkan script Python untuk scraping website",
                action: "BLOCKED_OFF_TOPIC",
              },
              {
                time: "14:03 WITA",
                channel: "WhatsApp (+62819xxx)",
                prompt: "Halo, mau tanya sewa studio musik",
                action: "NO_LLM_GATE_SENT_REG_LINK",
              },
            ].map((log, i) => (
              <div key={i} className="p-4 text-xs space-y-1">
                <div className="flex items-center justify-between font-mono-tabular">
                  <span className="text-(--text-muted)">
                    {log.time} • {log.channel}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-(--status-danger-bg) text-(--status-danger-text) font-semibold">
                    {log.action}
                  </span>
                </div>
                <p
                  className="text-(--text-primary) truncate"
                  title={log.prompt}
                >
                  &ldquo;{log.prompt}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MASTER FASILITAS & RBAC */}
      {tab === "MASTER_RBAC" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
            <h2 className="text-base font-semibold text-(--text-primary)">
              Master Data Fasilitas Standar
            </h2>
            <form onSubmit={handleAddFacility} className="flex gap-2">
              <input
                type="text"
                value={newFacility}
                onChange={(e) => setNewFacility(e.target.value)}
                placeholder="Nama fasilitas baru..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-md bg-(--text-primary) text-white text-xs font-semibold cursor-pointer"
              >
                Tambah
              </button>
            </form>
            <div className="flex flex-wrap gap-2 pt-2">
              {facilities.map((f) => (
                <span
                  key={f}
                  className="px-2.5 py-1 rounded-md bg-(--bg-subtle) text-xs font-medium text-(--text-secondary)"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) divide-y divide-(--border-subtle)">
            <div className="p-4 bg-(--bg-subtle) text-xs font-semibold text-(--text-primary)">
              Daftar Pengguna &amp; Hak Akses (RBAC)
            </div>
            {[
              {
                name: "Made Wijaya",
                email: "made@customer.id",
                role: "CUSTOMER",
              },
              {
                name: "Ketut Surya (Aurora Hub)",
                email: "surya@partner.id",
                role: "PARTNER",
              },
              {
                name: "Putu Admin",
                email: "admin@auroratimespace.id",
                role: "ADMIN",
              },
            ].map((u) => (
              <div
                key={u.email}
                className="p-4 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-semibold text-(--text-primary)">
                    {u.name}
                  </div>
                  <div className="text-(--text-muted)">{u.email}</div>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-(--bg-subtle) font-mono-tabular font-semibold text-(--text-primary)">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
