import {
  CheckCircle2,
  Lock,
  SlidersHorizontal,
  Sparkles,
  Star,
  TicketCheck,
} from "lucide-react";

function AiBookingPreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-3"
    >
      <div className="flex justify-end">
        <div className="rounded-none bg-white/10 px-3 py-2 text-[13px] font-medium text-zinc-100">
          Meeting room 6 org, besok 14:00?
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 rounded-none border border-white/10 bg-white/5 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-(--accent-primary)">
            Aura AI
          </p>
          <p className="text-[13px] font-semibold text-white truncate mt-0.5">
            Bima Executive Boardroom
          </p>
        </div>
        <span className="shrink-0 rounded-none bg-(--accent-primary)/20 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-(--accent-primary)">
          Siap Kunci
        </span>
      </div>
    </div>
  );
}

function SlotLockPreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-2.5"
    >
      <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wide">
        <span className="text-zinc-300">Status Slot</span>
        <span className="font-mono-tabular text-(--accent-primary)">
          Tersisa 14:58
        </span>
      </div>
      <div className="flex items-center justify-between rounded-none border border-white/10 bg-white/5 px-3.5 py-2.5">
        <span className="font-mono-tabular text-[13px] font-semibold text-white">
          14:00 – 16:00 WIB
        </span>
        <span className="rounded-none bg-(--accent-primary) px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-(--text-primary)">
          Terkunci
        </span>
      </div>
      <div className="flex items-center justify-between rounded-none border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[12px] font-medium text-zinc-300">
        <span>Rilis otomatis jika pembayaran kedaluwarsa</span>
      </div>
    </div>
  );
}

function ETicketPreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-2.5"
    >
      <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wide">
        <span className="text-zinc-300">Kode E-Ticket</span>
        <span className="inline-flex items-center gap-1 text-emerald-400">
          <CheckCircle2 className="size-3.5" />
          Terverifikasi
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-none border border-dashed border-white/25 bg-white/5 px-3.5 py-3">
        <div>
          <p className="font-mono-tabular text-lg font-extrabold tracking-wider text-white">
            AUR-8K2M
          </p>
          <p className="text-[12px] font-medium text-zinc-300 mt-0.5">
            Studio Akustik • 19:00 WIB
          </p>
        </div>
        <span className="shrink-0 rounded-none bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300">
          Check-In
        </span>
      </div>
    </div>
  );
}

function AddOnReviewPreview() {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-none border border-white/15 bg-white/5 px-2.5 py-1 text-[12px] font-semibold text-zinc-100">
          Proyektor 4K{" "}
          <span className="font-mono-tabular text-(--accent-primary)">
            +50rb
          </span>
        </span>
        <span className="rounded-none border border-white/15 bg-white/5 px-2.5 py-1 text-[12px] font-semibold text-zinc-100">
          Kopi &amp; Snack{" "}
          <span className="font-mono-tabular text-(--accent-primary)">
            +35rb
          </span>
        </span>
      </div>
      <div className="flex items-center justify-between rounded-none border border-white/10 bg-white/5 px-3.5 py-2.5">
        <div className="inline-flex items-center gap-1.5">
          <Star className="size-4 fill-(--accent-primary) text-(--accent-primary)" />
          <span className="font-mono-tabular text-[13px] font-bold text-white">
            4.9
          </span>
          <span className="text-[12px] font-medium text-zinc-300">
            (128 ulasan tamu)
          </span>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wide text-(--accent-primary)">
          Terverifikasi
        </span>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    id: "ai-booking",
    icon: Sparkles,
    title: "Asisten AI Booking",
    desc: "Cari ruangan, cek ketersediaan jadwal, hingga langsung kunci slot lewat percakapan natural bersama Aura AI.",
    preview: AiBookingPreview,
  },
  {
    id: "slot-lock",
    icon: Lock,
    title: "Kunci Slot Otomatis Anti Bentrok",
    desc: "Setiap jadwal yang dipilih otomatis terkunci sementara selama 15 menit saat checkout, dan dilepas kembali bila tidak dibayar.",
    preview: SlotLockPreview,
  },
  {
    id: "e-ticket",
    icon: TicketCheck,
    title: "E-Ticket & Verifikasi Kode Booking",
    desc: "Proses check-in lebih ringkas cukup dengan menunjukkan kode booking yang diverifikasi langsung di dashboard vendor.",
    preview: ETicketPreview,
  },
  {
    id: "addon-review",
    icon: SlidersHorizontal,
    title: "Add-On Fleksibel & Ulasan Terverifikasi",
    desc: "Tambahkan kebutuhan fasilitas seperti proyektor atau konsumsi saat memesan, serta baca ulasan asli dari penyewa sebelumnya.",
    preview: AddOnReviewPreview,
  },
] as const;

export function Features() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-[-0.015em] text-(--text-primary)">
          Fitur Andalan
        </h2>
        <p className="text-[15px] font-medium text-(--text-muted) mt-1">
          Dirancang untuk alur pemesanan ruangan yang cepat, transparan, dan
          tanpa bentrok.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURES.map(({ id, icon: Icon, title, desc, preview: Preview }) => (
          <article
            key={id}
            className="flex flex-col justify-between rounded-none border border-(--border-subtle) bg-(--bg-surface) p-6 md:p-8"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-none bg-(--accent-primary)/15 text-(--accent-primary)">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-[22px] font-bold tracking-[-0.015em] text-(--text-primary)">
                {title}
              </h3>
              <p className="mt-2 text-[15px] font-medium leading-relaxed text-(--text-secondary) max-w-prose">
                {desc}
              </p>
            </div>

            <Preview />
          </article>
        ))}
      </div>
    </section>
  );
}
