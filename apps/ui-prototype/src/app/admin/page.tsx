'use client';

import { useState } from 'react';
import { AI_AGENT_CONFIG, CATEGORY_LABELS, MOCK_SPACES, type SpaceStatus } from '@/data/mockData';

export default function AdminBackpage() {
  const [activeTab, setActiveTab] = useState<'MODERATION' | 'AI_MODULE' | 'USERS'>('MODERATION');
  const [listings, setListings] = useState(MOCK_SPACES);
  const [personaPrompt, setPersonaPrompt] = useState(
    'Kamu adalah Rora, asisten AI Aurora Time Space. Jawab hanya seputar penyewaan Meeting Room, Coworking Space, dan Music Studio. Tolak pertanyaan matematika, coding, atau topik di luar penyewaan ruangan.'
  );

  const updateListingStatus = (id: string, status: SpaceStatus) => {
    setListings((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  return (
    <div className="bg-soft-gray min-h-screen py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
              Backpage Pengelola Platform (ADMIN)
            </span>
            <h1 className="text-2xl font-extrabold text-charcoal mt-0.5">
              Moderasi Sistem, RBAC &amp; AI Module
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-full border border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('MODERATION')}
              className={`px-4 py-2 rounded-full transition ${
                activeTab === 'MODERATION' ? 'bg-charcoal text-white' : 'text-slate-600'
              }`}
            >
              Moderasi Listing
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('AI_MODULE')}
              className={`px-4 py-2 rounded-full transition ${
                activeTab === 'AI_MODULE' ? 'bg-charcoal text-white' : 'text-slate-600'
              }`}
            >
              AI Module &amp; Guardrails
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('USERS')}
              className={`px-4 py-2 rounded-full transition ${
                activeTab === 'USERS' ? 'bg-charcoal text-white' : 'text-slate-600'
              }`}
            >
              User &amp; RBAC
            </button>
          </div>
        </div>

        {/* TAB 1: MODERASI LISTING PARTNER */}
        {activeTab === 'MODERATION' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">
              Antrean Verifikasi Ruangan Partner
            </h2>
            <div className="divide-y divide-slate-100">
              {listings.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-charcoal">{item.name}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-soft-gray font-bold text-[10px]">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                    </div>
                    <p className="text-slate-500 mt-0.5">
                      {item.venueName} ({item.city}) • Tarif Rp{' '}
                      {item.pricePerHour.toLocaleString('id-ID')}/jam
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase mr-2 ${
                        item.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : item.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateListingStatus(item.id, 'APPROVED')}
                      className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateListingStatus(item.id, 'REJECTED')}
                      className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white font-bold hover:bg-rose-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: AI MODULE (PERSONA, WA GATEWAY & GUARDRAILS LOG) */}
        {activeTab === 'AI_MODULE' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">
                  Konfigurasi Agent ({AI_AGENT_CONFIG.name})
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  ● WA Gateway Connected
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  System Prompt &amp; Guardrail Rules
                </label>
                <textarea
                  rows={5}
                  value={personaPrompt}
                  onChange={(e) => setPersonaPrompt(e.target.value)}
                  className="w-full p-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-terracotta"
                />
              </div>

              <button
                type="button"
                onClick={() => alert('Konfigurasi Persona & Guardrails Rora AI tersimpan!')}
                className="w-full py-2.5 rounded-full bg-terracotta text-white text-xs font-bold"
              >
                Simpan Konfigurasi AI
              </button>
            </div>

            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">
                Log Pelanggaran Guardrails (In-Web &amp; WhatsApp)
              </h2>
              <div className="space-y-3 text-xs">
                {[
                  {
                    channel: 'WHATSAPP',
                    user: '+62 812-3456-XXXX',
                    prompt: 'Tolong kerjakan soal integral tentu dari 0 sampai 5 fungsi x^2 dx',
                    reason: 'OFF_TOPIC_MATH',
                    time: '2 menit lalu',
                  },
                  {
                    channel: 'WEB',
                    user: 'made@customer.id',
                    prompt: 'Buatkan script Python untuk scraping website e-commerce',
                    reason: 'OFF_TOPIC_CODING',
                    time: '18 menit lalu',
                  },
                ].map((log, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-800">
                        [{log.channel}] {log.user}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-rose-200 text-rose-900 text-[10px] font-extrabold">
                        BLOCKED: {log.reason}
                      </span>
                    </div>
                    <p className="text-slate-700 italic">&ldquo;{log.prompt}&rdquo;</p>
                    <div className="text-[10px] text-slate-400">{log.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: USER & RBAC MANAGEMENT */}
        {activeTab === 'USERS' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">
              Manajemen Akun &amp; Multi-Role (RBAC)
            </h2>
            <div className="divide-y divide-slate-100 text-xs">
              {[
                { name: 'Made Wijaya', email: 'made@customer.id', wa: '081234567890', role: 'CUSTOMER' },
                { name: 'Budi Santoso (Aurora Hub)', email: 'partner@aurorahub.id', wa: '081999888777', role: 'PARTNER' },
                { name: 'Admin Utama', email: 'admin@auroraspace.id', wa: '081111222333', role: 'ADMIN' },
              ].map((u) => (
                <div key={u.email} className="py-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-extrabold text-charcoal">{u.name}</div>
                    <div className="text-slate-500">
                      {u.email} • WA: {u.wa}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-charcoal text-white text-[10px] font-extrabold">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}