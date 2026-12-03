"use client";

import { useState } from "react";
import {
  CATEGORY_LABELS,
  MOCK_SPACES,
  type SpaceCategory,
  type SpaceStatus,
} from "@/data/mockData";

interface PartnerSpace {
  id: string;
  name: string;
  venueName: string;
  category: SpaceCategory;
  pricePerHour: number;
  capacity: number;
  facilities: string[];
  status: SpaceStatus;
}

const MASTER_FACILITIES = [
  "Proyektor / TV 4K",
  "Whiteboard Kaca",
  "Wi-Fi Fiber 300 Mbps",
  "Set Drum Akustik",
  "Ampli Gitar & Bass",
  "Mixer & Mic Kondensor",
];

export default function PartnerBackpage() {
  const [activeTab, setActiveTab] = useState<"SPACES" | "MAINTENANCE">(
    "SPACES",
  );
  const [spaces, setSpaces] = useState<PartnerSpace[]>(
    MOCK_SPACES.map((s) => ({
      id: s.id,
      name: s.name,
      venueName: s.venueName,
      category: s.category,
      pricePerHour: s.pricePerHour,
      capacity: s.capacity,
      facilities: s.facilities.map((f) => f.name),
      status: s.status,
    })),
  );

  // Form State Tambah Ruangan
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SpaceCategory>("MEETING_ROOM");
  const [price, setPrice] = useState(120000);
  const [capacity, setCapacity] = useState(8);
  const [selectedFacs, setSelectedFacs] = useState<string[]>([
    "Proyektor / TV 4K",
    "Wi-Fi Fiber 300 Mbps",
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State Blokir Jadwal Maintenance
  const [maintSpace, setMaintSpace] = useState(
    MOCK_SPACES[0]?.name ?? "Bima Executive Boardroom",
  );
  const [maintDate, setMaintDate] = useState("2026-12-06");
  const [maintSlot, setMaintSlot] = useState("13:00 - 15:00");
  const [maintReason, setMaintReason] = useState(
    "Perawatan rutin AC & kalibrasi audio",
  );
  const [maintLogs, setMaintLogs] = useState([
    {
      id: "mt-1",
      space: "Nakula Acoustic & Recording Studio",
      date: "2026-12-05",
      slot: "13:00 - 14:00",
      reason: "Ganti head snare drum & cek mixer",
    },
  ]);

  const toggleFacility = (fac: string) => {
    setSelectedFacs((prev) =>
      prev.includes(fac) ? prev.filter((f) => f !== fac) : [...prev, fac],
    );
  };

  const handleCreateSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 4) {
      setFormError("Nama ruangan wajib diisi minimal 4 karakter.");
      return;
    }
    if (price < 10000) {
      setFormError("Tarif sewa per jam minimal Rp 10.000.");
      return;
    }

    setFormError(null);
    const newItem: PartnerSpace = {
      id: `sp-${Date.now()}`,
      name: name.trim(),
      venueName: "Aurora Hub Renon",
      category,
      pricePerHour: price,
      capacity,
      facilities: selectedFacs,
      status: "PENDING_REVIEW",
    };
    setSpaces((prev) => [newItem, ...prev]);
    setName("");
    setShowForm(false);
  };

  const handleAddMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    setMaintLogs((prev) => [
      {
        id: `mt-${Date.now()}`,
        space: maintSpace,
        date: maintDate,
        slot: maintSlot,
        reason: maintReason,
      },
      ...prev,
    ]);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-(--border-subtle)">
        <div>
          <span className="text-xs font-medium text-(--text-muted)">
            Partner Venue Manager • Aurora Hub Renon
          </span>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-0.5">
            Kelola Ruangan &amp; Jadwal Operasional
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab("SPACES");
            setShowForm(!showForm);
          }}
          className="px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer"
        >
          {showForm ? "Tutup Form" : "+ Tambah Ruangan Baru"}
        </button>
      </div>

      {/* Tab Navigasi */}
      <div className="flex items-center gap-2 border-b border-(--border-subtle)">
        <button
          type="button"
          onClick={() => setActiveTab("SPACES")}
          className={`pb-3 px-1 text-[13px] font-semibold border-b-2 transition cursor-pointer ${
            activeTab === "SPACES"
              ? "border-(--accent-primary) text-(--text-primary)"
              : "border-transparent text-(--text-muted) hover:text-(--text-primary)"
          }`}
        >
          Daftar Ruangan ({spaces.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("MAINTENANCE")}
          className={`pb-3 px-1 ml-4 text-[13px] font-semibold border-b-2 transition cursor-pointer ${
            activeTab === "MAINTENANCE"
              ? "border-(--accent-primary) text-(--text-primary)"
              : "border-transparent text-(--text-muted) hover:text-(--text-primary)"
          }`}
        >
          Blokir Jadwal Maintenance ({maintLogs.length})
        </button>
      </div>

      {/* TAB 1: DAFTAR RUANGAN & FORM CRUD */}
      {activeTab === "SPACES" && (
        <div className="space-y-6">
          {showForm && (
            <form
              onSubmit={handleCreateSpace}
              className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5"
            >
              <div className="pb-3 border-b border-(--border-subtle)">
                <h2 className="text-base font-semibold text-(--text-primary)">
                  Daftarkan Ruangan Baru
                </h2>
                <p className="text-xs text-(--text-muted) mt-0.5">
                  Listing baru berstatus{" "}
                  <span className="font-mono-tabular">PENDING_REVIEW</span>{" "}
                  hingga disetujui Admin.
                </p>
              </div>

              {formError && (
                <div className="p-3 rounded-lg bg-(--status-danger-bg) text-(--status-danger-text) text-xs font-medium">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-(--text-primary)">
                    Nama Ruangan
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Arjuna Meeting Pod"
                    className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-(--text-primary)">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as SpaceCategory)
                    }
                    className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
                  >
                    <option value="MEETING_ROOM">Meeting Room</option>
                    <option value="COWORKING_SPACE">Coworking Space</option>
                    <option value="MUSIC_STUDIO">Music Studio</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-(--text-primary)">
                    Tarif per Jam (IDR)
                  </label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="px-3 py-2 font-mono-tabular text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-(--text-primary)">
                    Kapasitas Maksimal (Orang)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="px-3 py-2 font-mono-tabular text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
                  />
                </div>
              </div>

              {/* Relasi Fasilitas M:N */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-(--text-primary)">
                  Fasilitas &amp; Peralatan Tersedia (Relasi M:N)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {MASTER_FACILITIES.map((fac) => {
                    const checked = selectedFacs.includes(fac);
                    return (
                      <label
                        key={fac}
                        className={`flex items-center gap-2 p-2.5 rounded-md border cursor-pointer ${
                          checked
                            ? "border-(--text-primary) bg-(--bg-subtle) font-medium"
                            : "border-(--border-subtle) bg-(--bg-canvas) text-(--text-secondary)"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFacility(fac)}
                          className="accent-(--accent-primary)"
                        />
                        <span className="truncate">{fac}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-md border border-(--border-subtle) text-xs font-medium text-(--text-secondary) cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold cursor-pointer"
                >
                  Ajukan Moderasi Admin
                </button>
              </div>
            </form>
          )}

          {/* Tabel Daftar Ruangan Partner */}
          <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) text-xs font-medium text-(--text-muted)">
                  <th className="py-3 px-4">Nama Ruangan</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Tarif / Jam</th>
                  <th className="py-3 px-4">Kapasitas</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-subtle)">
                {spaces.map((sp) => (
                  <tr key={sp.id} className="hover:bg-(--bg-canvas)">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-(--text-primary) line-clamp-1">
                        {sp.name}
                      </div>
                      <div className="text-xs text-(--text-muted) mt-0.5 line-clamp-1">
                        {sp.facilities.join(", ") || "Tanpa fasilitas tambahan"}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-(--text-secondary)">
                      {CATEGORY_LABELS[sp.category]}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular font-semibold text-(--text-primary)">
                      Rp {sp.pricePerHour.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tabular text-(--text-secondary)">
                      {sp.capacity} org
                    </td>
                    <td className="py-3.5 px-4">
                      {sp.status === "APPROVED" && (
                        <span className="px-2.5 py-0.5 rounded-md bg-(--status-success-bg) text-(--status-success-text) font-mono-tabular text-xs font-semibold">
                          APPROVED
                        </span>
                      )}
                      {sp.status === "PENDING_REVIEW" && (
                        <span className="px-2.5 py-0.5 rounded-md bg-(--status-warning-bg) text-(--status-warning-text) font-mono-tabular text-xs font-semibold">
                          PENDING_REVIEW
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: BLOKIR JADWAL MAINTENANCE */}
      {activeTab === "MAINTENANCE" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddMaintenance}
            className="lg:col-span-5 p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4"
          >
            <h2 className="text-base font-semibold text-(--text-primary)">
              Kunci Slot Maintenance
            </h2>
            <p className="text-xs text-(--text-muted)">
              Slot yang dikunci otomatis tampil tidak tersedia pada kalender
              Customer.
            </p>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-(--text-primary)">
                Pilih Ruangan
              </label>
              <select
                value={maintSpace}
                onChange={(e) => setMaintSpace(e.target.value)}
                className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
              >
                {spaces.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-(--text-primary)">
                  Tanggal
                </label>
                <input
                  type="date"
                  value={maintDate}
                  onChange={(e) => setMaintDate(e.target.value)}
                  className="px-3 py-2 font-mono-tabular text-xs rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-(--text-primary)">
                  Rentang Jam
                </label>
                <input
                  type="text"
                  value={maintSlot}
                  onChange={(e) => setMaintSlot(e.target.value)}
                  className="px-3 py-2 font-mono-tabular text-xs rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-(--text-primary)">
                Alasan Pemblokiran
              </label>
              <input
                type="text"
                value={maintReason}
                onChange={(e) => setMaintReason(e.target.value)}
                className="px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas)"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-md bg-(--text-primary) text-white text-xs font-semibold cursor-pointer"
            >
              Simpan Blokir Jadwal
            </button>
          </form>

          <div className="lg:col-span-7 rounded-lg border border-(--border-subtle) bg-(--bg-surface) divide-y divide-(--border-subtle)">
            <div className="p-4 bg-(--bg-subtle) text-xs font-semibold text-(--text-primary)">
              Jadwal Maintenance Aktif
            </div>
            {maintLogs.map((item) => (
              <div
                key={item.id}
                className="p-4 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-semibold text-(--text-primary)">
                    {item.space}
                  </div>
                  <div className="text-(--text-muted) mt-0.5">
                    {item.reason}
                  </div>
                </div>
                <div className="text-right font-mono-tabular shrink-0">
                  <div className="font-semibold text-(--text-primary)">
                    {item.date}
                  </div>
                  <div className="text-(--text-muted)">{item.slot}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
