export default function DesignSystemPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-12">
      <div className="pb-6 border-b border-(--border-subtle)">
        <span className="font-mono-tabular text-xs text-(--text-muted)">
          DESIGN_SYSTEM.md • v2.0 (Anti-Slop 90-10 Tokens)
        </span>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-(--text-primary) mt-1">
          Sistem Desain &amp; Token Semantik Aurora Time Space
        </h1>
        <p className="text-sm text-(--text-secondary) mt-1 max-w-prose">
          Standar palet netral 90-10, skala spasi 8px, radius tajam 6px–8px, dan
          kontras tipografi untuk seluruh komponen antarmuka.
        </p>
      </div>

      {/* 1. Palet Warna 90-10 */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-(--text-primary)">
          1. Palet Warna (Aturan 90% Netral • 8% Brand • 2% Semantic)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-lg border border-(--border-subtle) bg-(--bg-canvas)">
            <div className="font-mono-tabular font-semibold">--bg-canvas</div>
            <div className="text-(--text-muted) mt-1">
              #FAFAFA • Base Halaman
            </div>
          </div>
          <div className="p-4 rounded-lg border border-(--border-subtle) bg-(--bg-surface)">
            <div className="font-mono-tabular font-semibold">--bg-surface</div>
            <div className="text-(--text-muted) mt-1">
              #FFFFFF • Surface Card
            </div>
          </div>
          <div className="p-4 rounded-lg border border-(--border-subtle) bg-(--text-primary) text-white">
            <div className="font-mono-tabular font-semibold">
              --text-primary
            </div>
            <div className="text-zinc-300 mt-1">#18181B • Teks Utama</div>
          </div>
          <div className="p-4 rounded-lg bg-(--accent-primary) text-(--accent-contrast)">
            <div className="font-mono-tabular font-semibold">
              --accent-primary
            </div>
            <div className="text-white/90 mt-1">#F28B66 • Primary CTA</div>
          </div>
        </div>
      </section>

      {/* 2. Tipografi */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-(--text-primary)">
          2. Tipografi (Plus Jakarta Sans &amp; JetBrains Mono)
        </h2>
        <div className="p-6 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-4">
          <div>
            <span className="text-xs text-(--text-muted)">
              Heading H1 (Bold, -0.02em)
            </span>
            <div className="text-2xl font-bold tracking-[-0.02em]">
              Pesan Meeting Room &amp; Studio Musik dalam 2 Menit
            </div>
          </div>
          <div className="pt-4 border-t border-(--border-subtle)">
            <span className="text-xs text-(--text-muted)">
              Monospace Tabular Nums (Harga, ID Booking &amp; Countdown)
            </span>
            <div className="font-mono-tabular text-base font-semibold mt-1">
              AUR-2026-8841 • Rp 150.000/jam • Sisa Waktu 14:52
            </div>
          </div>
        </div>
      </section>

      {/* 3. Status Semantic */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-(--text-primary)">
          3. Badge Status Transaksi &amp; Moderasi
        </h2>
        <div className="flex flex-wrap gap-3 font-mono-tabular text-xs font-semibold">
          <span className="px-3 py-1 rounded-md bg-(--status-success-bg) text-(--status-success-text)">
            CONFIRMED / APPROVED
          </span>
          <span className="px-3 py-1 rounded-md bg-(--status-warning-bg) text-(--status-warning-text)">
            PENDING_PAYMENT (15m)
          </span>
          <span className="px-3 py-1 rounded-md bg-(--status-danger-bg) text-(--status-danger-text)">
            EXPIRED / REJECTED
          </span>
        </div>
      </section>
    </div>
  );
}
