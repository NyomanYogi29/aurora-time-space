'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AI_AGENT_CONFIG } from '@/data/mockData';

interface Message {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  text: string;
  isGuardrailBlocked?: boolean;
  recommendedSpace?: {
    slug: string;
    name: string;
    category: string;
    price: string;
  };
}

export default function AIChatDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'ASSISTANT',
      text: AI_AGENT_CONFIG.welcomeMessage,
    },
  ]);

  const handleSend = (promptText?: string) => {
    const query = (promptText ?? input).trim();
    if (!query) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'USER',
      text: query,
    };

    const lower = query.toLowerCase();
    let botReply: Message;

    // Simulasi Layer 1 Guardrails: Tolak pertanyaan Matematika / Coding / Off-topic
    if (
      lower.includes('integral') ||
      lower.includes('matematika') ||
      lower.includes('kode') ||
      lower.includes('python') ||
      lower.includes('hitung')
    ) {
      botReply = {
        id: (Date.now() + 1).toString(),
        sender: 'ASSISTANT',
        isGuardrailBlocked: true,
        text: 'Maaf, saya Rora yang khusus membantu pencarian dan pemesanan ruangan di Aurora Time Space. Saya tidak dapat menjawab soal matematika atau membuat kode program. Ada ruang meeting, coworking, atau studio musik yang bisa saya carikan?',
      };
    } else {
      // Simulasi Database Grounding dari NeonDB
      botReply = {
        id: (Date.now() + 1).toString(),
        sender: 'ASSISTANT',
        text: 'Berdasarkan data real-time di Aurora Time Space, berikut studio musik dengan drum akustik di bawah Rp 100.000/jam yang masih tersedia:',
        recommendedSpace: {
          slug: 'nakula-acoustic-music-studio',
          name: 'Nakula Acoustic & Recording Studio',
          category: 'Music Studio • Denpasar',
          price: 'Rp 95.000 / jam',
        },
      };
    }

    setMessages((prev) => [...prev, userMsg, botReply]);
    if (!promptText) setInput('');
  };

  return (
    <>
      {/* Floating Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 bg-charcoal hover:bg-charcoal-dark text-white px-5 py-3.5 rounded-full shadow-xl border border-slate-700 transition cursor-pointer"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-terracotta animate-pulse" />
        <span className="text-xs font-bold tracking-wide">Tanya {AI_AGENT_CONFIG.name} AI</span>
      </button>

      {/* Slide-Over Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-charcoal/40 backdrop-blur-xs">
          <aside className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
            {/* Header */}
            <div className="p-4 bg-charcoal text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-terracotta flex items-center justify-center font-extrabold text-sm">
                  {AI_AGENT_CONFIG.avatarInitial}
                </div>
                <div>
                  <h3 className="text-sm font-bold">{AI_AGENT_CONFIG.name} — AI Concierge</h3>
                  <p className="text-[11px] text-slate-300">Database-Grounded • Guardrails Aktif</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-2.5 py-1 rounded-full hover:bg-slate-700 text-xs text-slate-300"
              >
                Tutup
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-soft-gray text-xs">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.sender === 'USER'
                      ? 'bg-charcoal text-white p-3.5 rounded-2xl rounded-tr-none max-w-[85%] ml-auto leading-relaxed'
                      : `bg-white p-3.5 rounded-2xl rounded-tl-none border max-w-[90%] leading-relaxed space-y-2.5 ${
                          msg.isGuardrailBlocked ? 'border-rose-300 bg-rose-50/60' : 'border-slate-200'
                        }`
                  }
                >
                  {msg.isGuardrailBlocked && (
                    <span className="inline-block px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-extrabold uppercase">
                      Guardrail Triggered • Off-Topic Logged
                    </span>
                  )}
                  <p className={msg.isGuardrailBlocked ? 'text-rose-900' : ''}>{msg.text}</p>

                  {msg.recommendedSpace && (
                    <div className="p-3 rounded-xl bg-soft-gray border border-slate-200">
                      <div className="text-[10px] font-bold text-terracotta uppercase">
                        {msg.recommendedSpace.category}
                      </div>
                      <div className="font-extrabold text-charcoal text-sm mt-0.5">
                        {msg.recommendedSpace.name}
                      </div>
                      <div className="text-xs font-bold text-slate-600 mt-1">
                        {msg.recommendedSpace.price}
                      </div>
                      <Link
                        href={`/spaces/${msg.recommendedSpace.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="mt-2.5 block text-center py-2 rounded-full bg-terracotta hover:bg-terracotta-hover text-white font-bold transition"
                      >
                        Lihat Jadwal &amp; Booking
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Test Prompts (Untuk Demo Fitur & Guardrail) */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleSend('Cari studio musik di bawah 100rb/jam dengan drum akustik')}
                className="px-2.5 py-1 rounded-full bg-soft-gray hover:bg-slate-200 text-[10px] font-semibold text-charcoal"
              >
                Cari Studio Musik &lt;100rb
              </button>
              <button
                type="button"
                onClick={() => handleSend('Buatkan kode Python dan hitung integral x^2')}
                className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-[10px] font-semibold text-rose-700"
              >
                Tes Guardrail (MTK/Coding)
              </button>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanya Rora seputar ruangan..."
                className="flex-1 text-xs px-4 py-2.5 rounded-full border border-slate-300 focus:outline-none focus:border-terracotta"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-full bg-terracotta hover:bg-terracotta-hover text-white text-xs font-bold transition"
              >
                Kirim
              </button>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}