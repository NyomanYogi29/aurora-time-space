"use client";

import { useState } from "react";
import Link from "next/link";
import { MOCK_SPACES } from "@/data/mockData";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  isBlocked?: boolean;
  recommendedSlug?: string;
  recommendedTitle?: string;
}

export default function AIChatDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m1",
      sender: "ai",
      text: "Halo, saya Rora. Sebutkan kategori ruangan (Meeting Room, Coworking, atau Studio Musik), kapasitas orang, dan budget per jam yang Anda cari.",
    },
  ]);

  const handleSend = (customPrompt?: string) => {
    const query = (customPrompt ?? input).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: query,
    };
    const lower = query.toLowerCase();

    // Guardrail Layer 1: Deteksi pertanyaan di luar domain penyewaan ruangan
    const isOffTopic =
      lower.includes("integral") ||
      lower.includes("matematika") ||
      lower.includes("python") ||
      lower.includes("coding") ||
      lower.includes("javascript") ||
      lower.includes("resep");

    let aiReply: Message;

    if (isOffTopic) {
      aiReply = {
        id: `a-${Date.now() + 1}`,
        sender: "ai",
        isBlocked: true,
        text: "Maaf, saya hanya membantu pencarian jadwal, fasilitas, dan tarif sewa Meeting Room, Coworking Space, atau Music Studio di Aurora Time Space.",
      };
    } else if (
      lower.includes("studio") ||
      lower.includes("musik") ||
      lower.includes("drum")
    ) {
      const studio = MOCK_SPACES.find((s) => s.category === "MUSIC_STUDIO");
      if (studio) {
        aiReply = {
          id: `a-${Date.now() + 1}`,
          sender: "ai",
          text: `Tersedia ${studio.name} di ${studio.city} dengan tarif Rp ${studio.pricePerHour.toLocaleString("id-ID")}/jam (kapasitas ${studio.capacity} orang).`,
          recommendedSlug: studio.slug,
          recommendedTitle: studio.name,
        };
      } else {
        aiReply = {
          id: `a-${Date.now() + 1}`,
          sender: "ai",
          text: "Saat ini belum ada studio musik yang tersedia di katalog.",
        };
      }
    } else {
      const room = MOCK_SPACES[0];
      if (room) {
        aiReply = {
          id: `a-${Date.now() + 1}`,
          sender: "ai",
          text: `Rekomendasi tersedia: ${room.name} di ${room.city} dengan tarif Rp ${room.pricePerHour.toLocaleString("id-ID")}/jam (maks. ${room.capacity} orang).`,
          recommendedSlug: room.slug,
          recommendedTitle: room.name,
        };
      } else {
        aiReply = {
          id: `a-${Date.now() + 1}`,
          sender: "ai",
          text: "Saat ini belum ada ruangan yang tersedia di katalog.",
        };
      }
    }

    setMessages((prev) => [...prev, userMsg, aiReply]);
    setInput("");
  };

  return (
    <>
      {/* Floating Trigger Button (sudut rounded-md sesuai Design System) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-(--text-primary) hover:bg-zinc-800 text-white text-xs font-semibold shadow-md flex items-center gap-2 cursor-pointer"
      >
        <span className="w-2 h-2 rounded-xs bg-(--accent-primary)" />
        <span>{isOpen ? "Tutup Rora AI" : "Tanya Rora AI"}</span>
      </button>

      {/* Drawer Panel */}
      {isOpen && (
        <div className="fixed bottom-16 right-5 z-50 w-90 max-w-[calc(100vw-2.5rem)] rounded-lg border border-(--border-subtle) bg-(--bg-surface) shadow-lg overflow-hidden flex flex-col">
          {/* Header + Simulasi Status Auth */}
          <div className="p-4 border-b border-(--border-subtle) bg-(--bg-subtle) flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-(--text-primary)">
                Rora • Asisten Ruang
              </div>
              <div className="text-[11px] text-(--text-muted)">
                Database Grounded + Guardrails
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsLoggedIn(!isLoggedIn)}
              className="px-2 py-1 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-[11px] font-medium text-(--text-secondary) cursor-pointer"
            >
              Mode: {isLoggedIn ? "Customer" : "Guest"}
            </button>
          </div>

          {/* Auth Gate untuk Guest */}
          {!isLoggedIn ? (
            <div className="p-6 text-center space-y-3">
              <h3 className="text-sm font-semibold text-(--text-primary)">
                Login Diperlukan untuk Konsultasi AI
              </h3>
              <p className="text-xs text-(--text-muted) leading-relaxed">
                Sesuai kebijakan akses RBAC, silakan masuk atau daftarkan nomor
                WhatsApp Anda terlebih dahulu sebelum menggunakan asisten AI.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-2 rounded-md border border-(--border-subtle) text-xs font-medium text-(--text-primary)"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="px-3.5 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold"
                >
                  Daftar Akun
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Messages */}
              <div className="p-4 h-72 overflow-y-auto space-y-3 text-xs">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-lg leading-relaxed ${
                        m.sender === "user"
                          ? "bg-(--text-primary) text-white"
                          : m.isBlocked
                            ? "bg-(--status-danger-bg) text-(--status-danger-text)"
                            : "bg-(--bg-subtle) text-(--text-primary)"
                      }`}
                    >
                      {m.text}
                      {m.recommendedSlug && (
                        <div className="mt-2 pt-2 border-t border-(--border-subtle)">
                          <Link
                            href={`/spaces/${m.recommendedSlug}`}
                            onClick={() => setIsOpen(false)}
                            className="inline-block font-semibold text-(--accent-primary) hover:underline"
                          >
                            Buka Jadwal {m.recommendedTitle} →
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Test Prompts (On-Topic & Guardrail Test) */}
              <div className="px-4 py-2 border-t border-(--border-subtle) bg-(--bg-canvas) flex gap-1.5 overflow-x-auto text-[11px]">
                <button
                  type="button"
                  onClick={() => handleSend("Cari studio musik di bawah 100rb")}
                  className="px-2.5 py-1 rounded-md border border-(--border-subtle) bg-(--bg-surface) whitespace-nowrap text-(--text-secondary) cursor-pointer"
                >
                  Cari studio musik
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSend("Kerjakan soal integral matematika")
                  }
                  className="px-2.5 py-1 rounded-md border border-red-200 bg-(--status-danger-bg) whitespace-nowrap text-(--status-danger-text) cursor-pointer"
                >
                  Uji Guardrail (MTK)
                </button>
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="p-3 border-t border-(--border-subtle) flex gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tulis kebutuhan ruangan..."
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus:outline-none focus:border-(--text-primary)"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
                >
                  Kirim
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
}
