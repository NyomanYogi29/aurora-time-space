export default function DesignSystemPage() {
  return (
    <div className="bg-soft-gray min-h-screen py-12 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta">
            packages/ui • Design Tokens
          </span>
          <h1 className="text-3xl font-extrabold text-charcoal mt-1">
            Aurora Time Space Design System
          </h1>
        </div>

        {/* Palet Warna */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider">1. Color Tokens</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-bold">
            <div className="p-4 rounded-xl bg-charcoal text-white">Charcoal (#2B303A)</div>
            <div className="p-4 rounded-xl bg-terracotta text-white">Terracotta (#F28B66)</div>
            <div className="p-4 rounded-xl bg-soft-gray text-charcoal border border-slate-200">
              Soft Gray (#F3F4F6)
            </div>
            <div className="p-4 rounded-xl bg-emerald-600 text-white">Confirmed (#059669)</div>
          </div>
        </section>

        {/* Buttons & Status Badges */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider">
            2. Buttons &amp; Booking Status Badges
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <button className="px-5 py-2.5 rounded-full bg-terracotta text-white">
              Primary Action
            </button>
            <button className="px-5 py-2.5 rounded-full bg-charcoal text-white">
              Secondary Action
            </button>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800">
              PENDING_PAYMENT (15m Lock)
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
              CONFIRMED
            </span>
            <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800">
              GUARDRAIL_BLOCKED
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}