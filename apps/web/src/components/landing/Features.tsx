import { getTranslations } from "next-intl/server";
import {
  CheckCircle2,
  Lock,
  SlidersHorizontal,
  Sparkles,
  Star,
  TicketCheck,
} from "lucide-react";

type FeaturesTranslator = Awaited<ReturnType<typeof getTranslations<"landing.features">>>;

function AiBookingPreview({ t }: { t: FeaturesTranslator }) {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-3"
    >
      <div className="flex justify-end">
        <div className="rounded-none bg-white/10 px-3 py-2 text-[13px] font-medium text-zinc-100">
          {t("previews.aiPrompt")}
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
          {t("previews.aiReady")}
        </span>
      </div>
    </div>
  );
}

function SlotLockPreview({ t }: { t: FeaturesTranslator }) {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-2.5"
    >
      <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wide">
        <span className="text-zinc-300">{t("previews.slotStatus")}</span>
        <span className="font-mono-tabular text-(--accent-primary)">
          {t("previews.slotRemaining")}
        </span>
      </div>
      <div className="flex items-center justify-between rounded-none border border-white/10 bg-white/5 px-3.5 py-2.5">
        <span className="font-mono-tabular text-[13px] font-semibold text-white">
          14:00 – 16:00 WIB
        </span>
        <span className="rounded-none bg-(--accent-primary) px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-(--text-primary)">
          {t("previews.slotLocked")}
        </span>
      </div>
      <div className="flex items-center justify-between rounded-none border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[12px] font-medium text-zinc-300">
        <span>{t("previews.slotAutoRelease")}</span>
      </div>
    </div>
  );
}

function ETicketPreview({ t }: { t: FeaturesTranslator }) {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-2.5"
    >
      <div className="flex items-center justify-between text-[12px] font-semibold uppercase tracking-wide">
        <span className="text-zinc-300">{t("previews.eTicketLabel")}</span>
        <span className="inline-flex items-center gap-1 text-emerald-400">
          <CheckCircle2 className="size-3.5" />
          {t("previews.verified")}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-none border border-dashed border-white/25 bg-white/5 px-3.5 py-3">
        <div>
          <p className="font-mono-tabular text-lg font-extrabold tracking-wider text-white">
            AUR-8K2M
          </p>
          <p className="text-[12px] font-medium text-zinc-300 mt-0.5">
            {t("previews.eTicketMeta")}
          </p>
        </div>
        <span className="shrink-0 rounded-none bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300">
          {t("previews.checkIn")}
        </span>
      </div>
    </div>
  );
}

function AddOnReviewPreview({ t }: { t: FeaturesTranslator }) {
  return (
    <div
      aria-hidden="true"
      className="mt-8 rounded-none bg-(--text-primary) p-4 text-white space-y-2.5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-none border border-white/15 bg-white/5 px-2.5 py-1 text-[12px] font-semibold text-zinc-100">
          {t("previews.addonProjector")}{" "}
          <span className="font-mono-tabular text-(--accent-primary)">
            +50k
          </span>
        </span>
        <span className="rounded-none border border-white/15 bg-white/5 px-2.5 py-1 text-[12px] font-semibold text-zinc-100">
          {t("previews.addonCoffee")}{" "}
          <span className="font-mono-tabular text-(--accent-primary)">
            +35k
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
            {t("previews.reviewCount", { count: 128 })}
          </span>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wide text-(--accent-primary)">
          {t("previews.verified")}
        </span>
      </div>
    </div>
  );
}

const FEATURE_KEYS = [
  { id: "aiBooking", icon: Sparkles, preview: AiBookingPreview },
  { id: "slotLock", icon: Lock, preview: SlotLockPreview },
  { id: "eTicket", icon: TicketCheck, preview: ETicketPreview },
  { id: "addonReview", icon: SlidersHorizontal, preview: AddOnReviewPreview },
] as const;

export async function Features() {
  const t = await getTranslations("landing.features");

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-[-0.015em] text-(--text-primary)">
          {t("title")}
        </h2>
        <p className="text-[15px] font-medium text-(--text-muted) mt-1">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURE_KEYS.map(({ id, icon: Icon, preview: Preview }) => (
          <article
            key={id}
            className="flex flex-col justify-between rounded-none border border-(--border-subtle) bg-(--bg-surface) p-6 md:p-8"
          >
            <div>
              <div className="inline-flex size-10 items-center justify-center rounded-none bg-(--accent-primary)/15 text-(--accent-primary)">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-[22px] font-bold tracking-[-0.015em] text-(--text-primary)">
                {t(`items.${id}.title`)}
              </h3>
              <p className="mt-2 text-[15px] font-medium leading-relaxed text-(--text-secondary) max-w-prose">
                {t(`items.${id}.desc`)}
              </p>
            </div>

            <Preview t={t} />
          </article>
        ))}
      </div>
    </section>
  );
}
