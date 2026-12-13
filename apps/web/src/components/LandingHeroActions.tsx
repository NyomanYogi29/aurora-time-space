"use client";

import { clientEnv } from "@aurora/env/client";
import { useChatStore } from "@/stores/useChatStore";

export function LandingHeroActions() {
  const openChat = useChatStore((s) => s.openChat);
  const botNumber = clientEnv.NEXT_PUBLIC_WHATSAPP_BOT_NUMBER.replace(/\D/g, "");
  const waHref = botNumber ? `https://wa.me/${botNumber}` : "/register";

  return (
    <>
      <button
        type="button"
        onClick={openChat}
        className="px-5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-sm font-medium text-(--text-primary) transition cursor-pointer"
      >
        Tanya Aura AI
      </button>
      <a
        href={waHref}
        target={botNumber ? "_blank" : undefined}
        rel={botNumber ? "noopener noreferrer" : undefined}
        className="px-5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-sm font-medium text-(--text-primary) transition"
      >
        Chat via WhatsApp
      </a>
    </>
  );
}
