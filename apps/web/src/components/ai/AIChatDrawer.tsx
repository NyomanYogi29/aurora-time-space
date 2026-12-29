"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AiRichCard } from "@aurora/types";
import { Badge } from "@aurora/ui/components/ui/badge";
import { toast } from "@aurora/ui/components/ui/toast";
import { RotateCcw, Send, ShieldAlert, TicketCheck, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePaymentWatcher } from "@/hooks/usePaymentWatcher";
import { formatCurrencyRp, formatLocalizedDate } from "@/lib/format";
import { useChatStore } from "@/stores/useChatStore";

function formatCountdown(lockedUntil: string, nowMs: number): string {
  if (nowMs <= 0) return "--:--";
  const target = new Date(lockedUntil).getTime();
  const diff = Math.max(0, Math.floor((target - nowMs) / 1000));
  const mins = Math.floor(diff / 60);
  const secs = diff % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function StructuredMessageText({ content }: { content: string }) {
  const lines = content.split("\n");

  return (
    <div className="space-y-1">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }

        const kvMatch =
          !/^https?:/i.test(trimmed) &&
          trimmed.match(/^(?:•\s*)?([^:\n]{2,28}):\s+(.+)$/);

        if (kvMatch) {
          const [, label, value] = kvMatch;
          const hasBullet = trimmed.startsWith("•");
          return (
            <div key={index} className="flex items-start gap-1.5 leading-relaxed">
              {hasBullet ? (
                <span className="text-(--accent-primary) shrink-0">•</span>
              ) : null}
              <div>
                <span className="font-semibold text-(--text-secondary)">
                  {label}:
                </span>{" "}
                <span className="text-(--text-primary)">{value}</span>
              </div>
            </div>
          );
        }

        if (trimmed.startsWith("• ")) {
          return (
            <div key={index} className="flex items-start gap-1.5 leading-relaxed">
              <span className="text-(--accent-primary) shrink-0">•</span>
              <span>{trimmed.slice(2)}</span>
            </div>
          );
        }

        return (
          <p key={index} className="leading-relaxed">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

function RichCardRenderer({
  card,
  nowMs,
  onCloseDrawer,
}: {
  card: AiRichCard;
  nowMs: number;
  onCloseDrawer: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("ai");
  const tCategory = useTranslations("enums.spaceCategory");

  if (card.type === "SPACE_RECOMMENDATION") {
    return (
      <div className="space-y-2 pt-1">
        {card.spaces.map((space) => (
          <Link
            key={space.id}
            href={`/spaces/${space.slug}`}
            onClick={onCloseDrawer}
            className="flex items-center gap-2.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-2 hover:border-(--text-primary) transition"
          >
            <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded bg-(--bg-subtle)">
              <Image
                src={space.primaryImage}
                alt={space.name}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-(--text-primary)">
                {space.name}
              </div>
              <div className="truncate text-[11px] text-(--text-muted)">
                {tCategory(space.category)} • {space.venue.city} •{" "}
                {t("card.maxCapacity", { count: space.capacity })}
              </div>
              <div className="font-mono-tabular text-[11px] font-bold text-(--accent-primary)">
                {formatCurrencyRp(space.pricePerHour, locale)}
                {t("card.perHour")}
              </div>
            </div>
          </Link>
        ))}
      </div>
    );
  }

  if (card.type === "PAYMENT_LINK") {
    const handlePay = () => {
      if (
        card.snapToken &&
        typeof window !== "undefined" &&
        (window as unknown as { snap?: { pay: (token: string) => void } }).snap
      ) {
        (
          window as unknown as { snap: { pay: (token: string) => void } }
        ).snap.pay(card.snapToken);
        return;
      }
      if (card.paymentUrl) {
        window.open(card.paymentUrl, "_blank", "noopener,noreferrer");
        return;
      }
      toast.error(t("card.paymentLinkMissing"));
    };

    return (
      <div className="mt-1.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) p-3 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono-tabular font-bold text-(--text-primary)">
            #{card.bookingCode}
          </span>
          <Badge variant="warning" className="font-mono-tabular text-[10px]">
            {t("card.remaining", {
              time: formatCountdown(card.lockedUntil, nowMs),
            })}
          </Badge>
        </div>
        <div className="text-(--text-primary) font-semibold">
          {card.spaceName}
        </div>
        <div className="text-[11px] text-(--text-muted)">
          {formatLocalizedDate(card.bookingDate, locale)} •{" "}
          {card.slots.join(", ")}
        </div>
        <div className="flex items-center justify-between border-t border-(--border-subtle) pt-2">
          <span className="text-[11px] text-(--text-muted)">
            {t("card.total")}
          </span>
          <span className="font-mono-tabular font-bold text-(--text-primary)">
            {formatCurrencyRp(card.grandTotal, locale)}
          </span>
        </div>
        <button
          type="button"
          onClick={handlePay}
          className="w-full rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) px-3 py-2 text-xs font-semibold text-(--accent-contrast) transition cursor-pointer"
        >
          {t("card.payNow")}
        </button>
      </div>
    );
  }

  if (card.type === "ETICKET_CONFIRMED") {
    const ticket = card.eTicket;
    const slotsText = ticket.slots
      .map((s) => `${s.startTime}-${s.endTime}`)
      .join(", ");

    return (
      <div className="mt-1.5 rounded-md border border-emerald-500/30 bg-(--status-success-bg) p-3 space-y-1.5 text-xs text-(--status-success-text)">
        <div className="flex items-center gap-1.5 font-semibold">
          <TicketCheck className="size-4 shrink-0" aria-hidden="true" />
          <span>{t("card.eTicketConfirmed")}</span>
        </div>
        <div className="font-mono-tabular text-sm font-bold text-(--text-primary)">
          #{ticket.bookingCode}
        </div>
        <div className="text-(--text-primary) font-medium">
          {ticket.spaceName} — {ticket.venueName}
        </div>
        <div className="text-[11px] text-(--text-secondary)">
          {formatLocalizedDate(ticket.bookingDate, locale)} • {slotsText}
        </div>
        <div className="font-mono-tabular text-[11px] font-semibold text-(--text-primary)">
          {t("card.totalPaid", {
            amount: formatCurrencyRp(ticket.grandTotal, locale),
          })}
        </div>
      </div>
    );
  }

  if (card.type === "GUARDRAIL_BLOCK") {
    return (
      <div className="mt-1.5 flex items-start gap-2 rounded-md border border-(--status-warning-text)/30 bg-(--status-warning-bg) p-2.5 text-[11px] text-(--status-warning-text)">
        <ShieldAlert className="size-3.5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-semibold">
            {t("card.guardrail", { category: card.category })}
          </span>{" "}
          {card.reason}
        </div>
      </div>
    );
  }

  return null;
}

export function AIChatDrawer() {
  const t = useTranslations("ai");
  const tCommon = useTranslations("common");
  const quickPrompts = t.raw("quickPrompts") as string[];
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    isOpen,
    messages,
    isSending,
    watchingBookingCode,
    error,
    toggleChat,
    closeChat,
    sendMessage,
    markBookingConfirmedInChat,
    resetChat,
  } = useChatStore();

  const [input, setInput] = useState("");
  const [nowMs, setNowMs] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [edge, setEdge] = useState<"left" | "right">("right");
  const [bottomOffset, setBottomOffset] = useState(20);
  const [dragCoords, setDragCoords] = useState<{ x: number; y: number } | null>(
    null,
  );

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    startLeft: number;
    startTop: number;
    moved: boolean;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  usePaymentWatcher(watchingBookingCode, {
    enabled: Boolean(watchingBookingCode) && isAuthenticated,
    onConfirmed: (eTicket) => {
      markBookingConfirmedInChat(eTicket);
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    const initial = setTimeout(() => setNowMs(Date.now()), 0);
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, messages.length, isSending]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isSending) return;
    setInput("");
    await sendMessage(text);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;

      const dx = e.clientX - start.pointerX;
      const dy = e.clientY - start.pointerY;
      if (!start.moved && Math.hypot(dx, dy) > 5) {
        start.moved = true;
      }

      if (start.moved) {
        const clampedX = Math.max(
          12,
          Math.min(window.innerWidth - 56, start.startLeft + dx),
        );
        const clampedY = Math.max(
          12,
          Math.min(window.innerHeight - 56, start.startTop + dy),
        );
        setDragCoords({ x: clampedX, y: clampedY });
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      dragStartRef.current = null;

      if (start.moved) {
        const dx = e.clientX - start.pointerX;
        const dy = e.clientY - start.pointerY;
        const finalX = start.startLeft + dx;
        const finalTop = Math.max(
          16,
          Math.min(window.innerHeight - 64, start.startTop + dy),
        );

        const btnHeight = triggerRef.current?.offsetHeight ?? 44;
        const nextBottom = Math.max(
          16,
          Math.min(
            window.innerHeight - btnHeight - 16,
            window.innerHeight - finalTop - btnHeight,
          ),
        );

        setEdge(finalX < window.innerWidth / 2 ? "left" : "right");
        setBottomOffset(nextBottom);
        setDragCoords(null);
      } else {
        setDragCoords(null);
        toggleChat();
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [toggleChat]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startLeft: rect.left,
      startTop: rect.top,
      moved: false,
    };
  };

  const isDragging = dragCoords !== null;
  const isExpanded = isOpen || isHovered;
  const openBelow =
    typeof window !== "undefined" && bottomOffset > window.innerHeight / 2;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onPointerDown={handlePointerDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label={isOpen ? t("closeButton") : t("openButton")}
        style={
          isDragging
            ? {
                left: `${dragCoords.x}px`,
                top: `${dragCoords.y}px`,
                touchAction: "none",
              }
            : {
                ...(edge === "left" ? { left: "20px" } : { right: "20px" }),
                bottom: `${bottomOffset}px`,
                touchAction: "none",
              }
        }
        className={`fixed z-50 flex h-11 items-center justify-center overflow-hidden bg-(--text-primary) hover:bg-zinc-800 text-white text-xs font-semibold shadow-md select-none ${
          isDragging
            ? "cursor-grabbing"
            : "cursor-grab transition-[width,border-radius,padding,background-color] duration-200"
        } ${
          isExpanded
            ? "w-40 px-4 gap-2 rounded-md"
            : "w-11 px-0 gap-0 rounded-full"
        }`}
      >
        <span className="relative flex size-2.5 shrink-0 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-xs bg-(--accent-primary) opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-xs bg-(--accent-primary)" />
        </span>
        <span
          className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-200 ${
            isExpanded ? "max-w-32 opacity-100" : "max-w-0 opacity-0"
          }`}
        >
          {isOpen ? t("closeButton") : t("openButton")}
        </span>
      </button>

      {isOpen ? (
        <aside
          aria-label={t("drawerAriaLabel")}
          style={{
            ...(edge === "left" ? { left: "20px" } : { right: "20px" }),
            ...(openBelow
              ? { top: `${Math.max(16, (typeof window !== "undefined" ? window.innerHeight : 800) - bottomOffset + 12)}px` }
              : { bottom: `${bottomOffset + 52}px` }),
          }}
          className="fixed z-50 w-96 max-w-[calc(100vw-2.5rem)] rounded-lg border border-(--border-subtle) bg-(--bg-surface) shadow-lg overflow-hidden flex flex-col"
        >
          <div className="p-3.5 border-b border-(--border-subtle) bg-(--bg-subtle) flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-(--text-primary)">
                {t("headerTitle")}
              </div>
              <div className="text-[11px] text-(--text-muted)">
                {t("headerSubtitle")}
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 ? (
                <button
                  type="button"
                  onClick={resetChat}
                  title={t("resetChat")}
                  aria-label={t("resetChat")}
                  className="p-1.5 rounded-md text-(--text-muted) hover:bg-(--bg-surface) hover:text-(--text-primary) cursor-pointer"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={closeChat}
                aria-label={t("closeChat")}
                className="p-1.5 rounded-md text-(--text-muted) hover:bg-(--bg-surface) hover:text-(--text-primary) cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!authLoading && !isAuthenticated ? (
            <div className="p-6 text-center space-y-3">
              <h3 className="text-sm font-semibold text-(--text-primary)">
                {t("loginRequiredTitle")}
              </h3>
              <p className="text-xs text-(--text-muted) leading-relaxed">
                {t("loginRequiredDesc")}
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={closeChat}
                  className="px-3.5 py-2 rounded-md border border-(--border-subtle) text-xs font-medium text-(--text-primary) hover:bg-(--bg-subtle)"
                >
                  {tCommon("login")}
                </Link>
                <Link
                  href="/register"
                  onClick={closeChat}
                  className="px-3.5 py-2 rounded-md bg-(--accent-primary) text-(--accent-contrast) text-xs font-semibold hover:bg-(--accent-hover)"
                >
                  {tCommon("register")}
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="h-88 overflow-y-auto p-3.5 space-y-3 bg-(--bg-canvas)">
                {messages.length === 0 ? (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-3 text-xs text-(--text-secondary) leading-relaxed">
                      {t("welcomePrefix")}{" "}
                      <strong className="text-(--text-primary)">Aura AI</strong>
                      {t("welcomeSuffix")}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {quickPrompts.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => void sendMessage(prompt)}
                          className="rounded-full border border-(--border-subtle) bg-(--bg-surface) px-2.5 py-1 text-[11px] text-(--text-secondary) hover:border-(--text-primary) hover:text-(--text-primary) transition cursor-pointer"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === "USER";
                    const isEmptyStreaming =
                      !isUser && isSending && msg.content.trim() === "";

                    if (isEmptyStreaming) {
                      return (
                        <div key={msg.id} className="flex items-start">
                          <div className="rounded-lg border border-(--border-subtle) bg-(--bg-surface) px-3 py-2 text-xs text-(--text-muted)">
                            {t("typing")}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                            isUser
                              ? "bg-(--text-primary) text-(--bg-surface) whitespace-pre-wrap"
                              : "border border-(--border-subtle) bg-(--bg-surface) text-(--text-primary)"
                          }`}
                        >
                          {isUser ? (
                            msg.content
                          ) : (
                            <StructuredMessageText content={msg.content} />
                          )}
                          {!isUser &&
                            msg.richCards?.map((card, idx) => (
                              <RichCardRenderer
                                key={`${msg.id}-card-${idx}`}
                                card={card}
                                nowMs={nowMs}
                                onCloseDrawer={closeChat}
                              />
                            ))}
                        </div>
                      </div>
                    );
                  })
                )}

                {error ? (
                  <div className="rounded-md bg-(--status-danger-bg) px-3 py-2 text-[11px] text-(--status-danger-text)">
                    {error}
                  </div>
                ) : null}

                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-3 border-t border-(--border-subtle) bg-(--bg-surface) flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("placeholder")}
                  disabled={isSending}
                  className="flex-1 min-h-9 rounded-md border border-(--border-subtle) bg-(--bg-canvas) px-3 text-xs text-(--text-primary) placeholder:text-(--text-muted) outline-none focus:border-(--text-primary)"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label={t("sendMessage")}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) disabled:opacity-40 text-(--accent-contrast) transition cursor-pointer"
                >
                  <Send className="size-3.5" aria-hidden="true" />
                </button>
              </form>
            </>
          )}
        </aside>
      ) : null}
    </>
  );
}
