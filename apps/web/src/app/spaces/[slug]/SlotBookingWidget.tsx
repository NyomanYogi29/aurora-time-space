"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  SpaceAdditionalItemDto,
  SpaceDetailDto,
  SpaceSlotDto,
} from "@aurora/types";
import { toast } from "@aurora/ui/components/ui/toast";
import { AdditionalItemsSection } from "@/components/spaces/booking-widget/AdditionalItemsSection";
import { BookingSummarySidebar } from "@/components/spaces/booking-widget/BookingSummarySidebar";
import {
  SlotCalendarSection,
  formatSlotLabel,
} from "@/components/spaces/booking-widget/SlotCalendarSection";
import { SpaceFacilitiesSection } from "@/components/spaces/booking-widget/SpaceFacilitiesSection";
import { VerifiedReviewsSection } from "@/components/spaces/booking-widget/VerifiedReviewsSection";
import { useAuth } from "@/hooks/useAuth";
import { usePaymentWatcher } from "@/hooks/usePaymentWatcher";
import { useSpaceAvailability } from "@/hooks/useSpaceAvailability";
import { bookingsService } from "@/service/bookings.service";
import { useBookingStore } from "@/stores/useBookingStore";

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        callbacks?: {
          onSuccess?: () => void;
          onPending?: () => void;
          onError?: () => void;
          onClose?: () => void;
        },
      ) => void;
    };
  }
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function SlotBookingWidget({
  space,
}: {
  space: SpaceDetailDto;
}) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const {
    draft,
    activeBooking,
    setDraft,
    toggleSlot,
    setAddOnQty,
    clearDraft,
    setActiveBooking,
    clearActiveBooking,
  } = useBookingStore();

  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDraftForThisSpace = draft?.spaceSlug === space.slug;
  const date =
    (isDraftForThisSpace && draft.date) || getTodayDateString();
  const selectedSlots = isDraftForThisSpace ? draft.selectedSlots : [];
  const selectedAddons = isDraftForThisSpace ? draft.selectedAddOns : {};

  useEffect(() => {
    if (!isDraftForThisSpace) {
      setDraft({
        spaceSlug: space.slug,
        spaceName: space.name,
        date: getTodayDateString(),
        selectedSlots: [],
        selectedAddOns: {},
        notes: "",
      });
    }
  }, [isDraftForThisSpace, setDraft, space.slug, space.name]);

  const {
    slots,
    loading: slotsLoading,
    error: slotsError,
    refetch: refetchAvailability,
  } = useSpaceAvailability(space.slug, date);

  usePaymentWatcher(activeBooking?.bookingCode, {
    enabled: Boolean(
      activeBooking &&
        (activeBooking.status === "LOCKED" ||
          activeBooking.status === "PENDING_PAYMENT"),
    ),
    onConfirmed: () => {
      clearActiveBooking();
      void refetchAvailability();
      router.push("/dashboard");
    },
  });

  const handleDateChange = (nextDate: string) => {
    setInfoMessage(null);
    setDraft({
      spaceSlug: space.slug,
      spaceName: space.name,
      date: nextDate,
      selectedSlots: [],
    });
  };

  const handleToggleSlot = (slot: SpaceSlotDto) => {
    setInfoMessage(null);
    if (!isDraftForThisSpace) {
      setDraft({
        spaceSlug: space.slug,
        spaceName: space.name,
        date,
      });
    }
    toggleSlot({ startTime: slot.startTime, endTime: slot.endTime });
  };

  const handleUpdateAddonQty = (item: SpaceAdditionalItemDto, delta: number) => {
    const current = selectedAddons[item.id] ?? 0;
    const next = Math.min(item.maxQty, Math.max(0, current + delta));
    setAddOnQty(item.id, next);
  };

  const durationHours = selectedSlots.length;
  const roomSubtotal = durationHours * space.pricePerHour;

  const availableAddons = space.additionalItems.filter((i) => i.isActive);
  const selectedAddonDetails = availableAddons
    .filter((item) => (selectedAddons[item.id] ?? 0) > 0)
    .map((item) => {
      const qty = selectedAddons[item.id] ?? 0;
      const multiplier =
        item.pricingUnit === "PER_HOUR" ? Math.max(1, durationHours) : 1;
      const subtotal = item.price * qty * multiplier;
      return { ...item, qty, subtotal };
    });

  const selectedAddonCount = selectedAddonDetails.reduce(
    (acc, i) => acc + i.qty,
    0,
  );
  const addonsSubtotal = selectedAddonDetails.reduce(
    (sum, item) => sum + item.subtotal,
    0,
  );
  const totalPrice = roomSubtotal + addonsSubtotal;

  const averageRating =
    space.avgRating > 0
      ? space.avgRating.toFixed(1)
      : space.reviews.length > 0
        ? (
            space.reviews.reduce((sum, r) => sum + r.rating, 0) /
            space.reviews.length
          ).toFixed(1)
        : "5.0";

  const handleBookAttempt = async () => {
    if (selectedSlots.length === 0) return;

    setDraft({
      spaceSlug: space.slug,
      spaceName: space.name,
      date,
      selectedSlots,
      selectedAddOns: selectedAddons,
    });

    if (!isAuthenticated) {
      router.push(`/login?redirect=/spaces/${space.slug}`);
      return;
    }

    setIsSubmitting(true);
    setInfoMessage(null);
    try {
      const booking = await bookingsService.createBooking({
        spaceId: space.id,
        bookingDate: date,
        slots: selectedSlots,
        additionalItems: selectedAddonDetails.map((item) => ({
          additionalItemId: item.id,
          quantity: item.qty,
        })),
      });

      setActiveBooking({
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        lockedUntil: booking.lockedUntil,
        paymentUrl: booking.paymentUrl,
        snapToken: booking.snapToken,
        status: booking.status,
      });
      clearDraft();
      void refetchAvailability();

      if (booking.snapToken && typeof window !== "undefined" && window.snap) {
        window.snap.pay(booking.snapToken, {
          onSuccess: () => {
            toast.success("Pembayaran berhasil! Memverifikasi E-Ticket...");
          },
          onPending: () => {
            toast.info("Menunggu penyelesaian pembayaran Midtrans.");
          },
          onError: () => {
            toast.error("Pembayaran gagal atau dibatalkan.");
          },
          onClose: () => {
            toast.info(
              `Booking ${booking.bookingCode} dikunci 15 menit. Anda dapat melanjutkan pembayaran di Dashboard.`,
            );
          },
        });
      } else if (booking.paymentUrl) {
        window.open(booking.paymentUrl, "_blank", "noopener,noreferrer");
        toast.info(
          `Booking ${booking.bookingCode} dikunci 15 menit. Selesaikan pembayaran di tab Midtrans.`,
        );
      } else {
        toast.success(
          `Booking ${booking.bookingCode} dibuat. Lanjutkan pembayaran di Dashboard.`,
        );
        router.push("/dashboard");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal membuat booking. Silakan coba lagi.";
      setInfoMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 space-y-6">
        <SpaceFacilitiesSection space={space} />

        <SlotCalendarSection
          date={date}
          onDateChange={handleDateChange}
          slots={slots}
          loading={slotsLoading}
          error={slotsError}
          selectedSlots={selectedSlots.map(formatSlotLabel)}
          onToggleSlot={handleToggleSlot}
          infoMessage={infoMessage}
          onInfoMessage={setInfoMessage}
        />

        <AdditionalItemsSection
          availableAddons={availableAddons}
          selectedAddons={selectedAddons}
          selectedCount={selectedAddonCount}
          onUpdateAddonQty={handleUpdateAddonQty}
        />

        <VerifiedReviewsSection
          reviews={space.reviews}
          averageRating={averageRating}
        />
      </div>

      <BookingSummarySidebar
        spaceName={space.name}
        date={date}
        durationHours={durationHours}
        selectedSlots={selectedSlots.map(formatSlotLabel)}
        selectedAddonDetails={selectedAddonDetails}
        roomSubtotal={roomSubtotal}
        addonsSubtotal={addonsSubtotal}
        totalPrice={totalPrice}
        userName={user?.name}
        isSubmitting={isSubmitting}
        onBookAttempt={handleBookAttempt}
      />
    </div>
  );
}
