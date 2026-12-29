"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { BookingDto, BookingStatus } from "@aurora/types";
import { Badge } from "@aurora/ui/components/ui/badge";
import { Card } from "@aurora/ui/components/ui/card";
import { formatCurrencyRp, formatLocalizedDate } from "@/lib/format";

function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const STATUS_VARIANT: Record<
  BookingStatus,
  "success" | "warning" | "secondary" | "destructive"
> = {
  LOCKED: "warning",
  CONFIRMED: "success",
  PENDING_PAYMENT: "warning",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  EXPIRED: "destructive",
};

interface BookingCardProps {
  booking: BookingDto;
  nowMs: number;
  hasReviewed?: boolean;
  isCancelling?: boolean;
  onViewTicket: (booking: BookingDto) => void;
  onPayNow: (booking: BookingDto) => void;
  onCancel: (booking: BookingDto) => void;
  onOpenReview: (booking: BookingDto) => void;
}

export function BookingCard({
  booking,
  nowMs,
  hasReviewed = false,
  isCancelling = false,
  onViewTicket,
  onPayNow,
  onCancel,
  onOpenReview,
}: BookingCardProps) {
  const locale = useLocale();
  const t = useTranslations("userDashboard.card");
  const tStatus = useTranslations("userDashboard.status");

  const sortedSlots = [...booking.slots].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  const startTime = sortedSlots[0]?.startTime ?? "-";
  const endTime = sortedSlots[sortedSlots.length - 1]?.endTime ?? "-";
  const durationHours = sortedSlots.length;

  const lockedUntilMs = booking.lockedUntil
    ? new Date(booking.lockedUntil).getTime()
    : 0;
  const remainingSeconds =
    nowMs > 0 && lockedUntilMs > nowMs
      ? Math.floor((lockedUntilMs - nowMs) / 1000)
      : 0;

  const isPending =
    booking.status === "PENDING_PAYMENT" || booking.status === "LOCKED";

  return (
    <Card className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-36 h-24 rounded-md border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative shrink-0">
          <Image
            src={booking.primaryImage}
            alt={booking.spaceName}
            fill
            sizes="160px"
            className="object-cover"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={STATUS_VARIANT[booking.status]}>
              {tStatus(booking.status)}
            </Badge>
            <span className="font-mono-tabular text-xs font-semibold text-(--text-muted)">
              #{booking.bookingCode}
            </span>
          </div>

          <h2 className="text-base font-semibold text-(--text-primary)">
            {booking.spaceName}
          </h2>

          <p className="text-[13px] text-(--text-secondary)">
            {booking.venueName} • {booking.city}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-(--text-muted) pt-0.5">
            <span>
              {t("schedule")}{" "}
              <strong className="text-(--text-primary)">
                {formatLocalizedDate(booking.bookingDate, locale)}
              </strong>
            </span>
            <span className="font-mono-tabular">
              {t("time")}{" "}
              <strong className="text-(--text-primary)">
                {startTime} – {endTime}
              </strong>{" "}
              {t("hours", { count: durationHours })}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-(--border-subtle) shrink-0">
        <div className="lg:text-right font-mono-tabular">
          <div className="text-[11px] text-(--text-muted)">
            {t("totalPayment")}
          </div>
          <div className="text-base font-bold text-(--text-primary)">
            {formatCurrencyRp(booking.grandTotal, locale)}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {booking.status === "CONFIRMED" && (
            <button
              type="button"
              onClick={() => onViewTicket(booking)}
              className="min-h-11 px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            >
              {t("viewTicket")}
            </button>
          )}

          {isPending && (
            <>
              {remainingSeconds > 0 && (
                <Badge
                  variant="warning"
                  className="font-mono-tabular px-2.5 py-1.5"
                >
                  {t("remaining", { time: formatCountdown(remainingSeconds) })}
                </Badge>
              )}
              <button
                type="button"
                onClick={() => onPayNow(booking)}
                className="min-h-11 px-4 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
              >
                {t("continuePay")}
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => onCancel(booking)}
                className="min-h-11 px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) disabled:opacity-50 text-xs font-medium text-(--text-primary) transition cursor-pointer"
              >
                {t("cancel")}
              </button>
            </>
          )}

          {booking.status === "COMPLETED" && (
            <>
              {hasReviewed ? (
                <Badge variant="success" className="px-3 py-2">
                  {t("reviewed")}
                </Badge>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenReview(booking)}
                  className="min-h-11 px-3.5 py-2 rounded-md bg-(--accent-primary) hover:bg-(--accent-hover) text-(--accent-contrast) text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
                >
                  {t("writeReview")}
                </button>
              )}
              <Link
                href={`/spaces/${booking.spaceSlug}`}
                className="min-h-11 inline-flex items-center px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-medium text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
              >
                {t("bookAgain")}
              </Link>
            </>
          )}

          {(booking.status === "CANCELLED" || booking.status === "EXPIRED") && (
            <Link
              href={`/spaces/${booking.spaceSlug}`}
              className="min-h-11 inline-flex items-center px-3.5 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) hover:bg-(--bg-subtle) text-xs font-medium text-(--text-primary) transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            >
              {t("bookAgain")}
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
