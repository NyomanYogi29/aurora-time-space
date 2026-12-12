"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdditionalItemsSection } from "@/components/spaces/booking-widget/AdditionalItemsSection";
import { BookingSummarySidebar } from "@/components/spaces/booking-widget/BookingSummarySidebar";
import { SlotCalendarSection } from "@/components/spaces/booking-widget/SlotCalendarSection";
import { SpaceFacilitiesSection } from "@/components/spaces/booking-widget/SpaceFacilitiesSection";
import { VerifiedReviewsSection } from "@/components/spaces/booking-widget/VerifiedReviewsSection";
import { useSession } from "@/lib/auth-client";
import {
  ADDITIONAL_ITEMS_BY_CATEGORY,
  MOCK_REVIEWS,
  type AdditionalItem,
  type SpaceItem,
  type SpaceReview,
} from "@/data/mockData";

export default function SlotBookingWidget({ space }: { space: SpaceItem }) {
  const router = useRouter();
  const { data: session } = useSession();
  const [date, setDate] = useState("2026-12-05");
  const [selectedSlots, setSelectedSlots] = useState<string[]>([
    "10:00 - 11:00",
  ]);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, number>>(
    {},
  );
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [customReviews] = useState<SpaceReview[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("aurora_custom_reviews");
      if (saved) {
        const parsed = JSON.parse(saved) as SpaceReview[];
        return parsed.filter((r) => r.spaceSlug === space.slug);
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return [];
  });

  const spaceReviews = [
    ...customReviews,
    ...MOCK_REVIEWS.filter((r) => r.spaceSlug === space.slug),
  ];

  const averageRating =
    spaceReviews.length > 0
      ? (
          spaceReviews.reduce((sum, r) => sum + r.rating, 0) /
          spaceReviews.length
        ).toFixed(1)
      : "5.0";

  const availableAddons: AdditionalItem[] =
    ADDITIONAL_ITEMS_BY_CATEGORY[space.category] ?? [];

  const toggleSlot = (slot: string) => {
    setInfoMessage(null);
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const updateAddonQty = (item: AdditionalItem, delta: number) => {
    setSelectedAddons((prev) => {
      const current = prev[item.id] ?? 0;
      const next = Math.min(item.maxQty, Math.max(0, current + delta));
      if (next === 0) {
        const nextMap = { ...prev };
        delete nextMap[item.id];
        return nextMap;
      }
      return { ...prev, [item.id]: next };
    });
  };

  const durationHours = selectedSlots.length;
  const roomSubtotal = durationHours * space.pricePerHour;

  const selectedAddonDetails = availableAddons
    .filter((item) => (selectedAddons[item.id] ?? 0) > 0)
    .map((item) => {
      const qty = selectedAddons[item.id] ?? 0;
      const multiplier =
        item.billingType === "PER_HOUR" ? Math.max(1, durationHours) : 1;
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

  const handleBookAttempt = () => {
    if (selectedSlots.length === 0) return;

    const draftBooking = {
      spaceSlug: space.slug,
      spaceName: space.name,
      date,
      slots: selectedSlots,
      additionalItems: selectedAddonDetails.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        billingType: item.billingType,
        subtotal: item.subtotal,
      })),
      roomSubtotal,
      addonsSubtotal,
      totalPrice,
    };
    sessionStorage.setItem(
      "aurora_pending_booking_draft",
      JSON.stringify(draftBooking),
    );

    if (session?.user) {
      setInfoMessage(
        `[DATA SIMULASI] Draft kunci slot (${selectedSlots.length} jam) tersimpan untuk ${session.user.name}. Integrasi API penguncian jadwal 15 menit & pembayaran sedang disiapkan.`,
      );
      return;
    }

    router.push(`/login?redirect=/spaces/${space.slug}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 space-y-6">
        <SpaceFacilitiesSection space={space} />

        <SlotCalendarSection
          date={date}
          onDateChange={setDate}
          bookedSlots={space.bookedSlots}
          lockedSlots={space.lockedSlots}
          selectedSlots={selectedSlots}
          onToggleSlot={toggleSlot}
          infoMessage={infoMessage}
          onInfoMessage={setInfoMessage}
        />

        <AdditionalItemsSection
          availableAddons={availableAddons}
          selectedAddons={selectedAddons}
          selectedCount={selectedAddonCount}
          onUpdateAddonQty={updateAddonQty}
        />

        <VerifiedReviewsSection
          reviews={spaceReviews}
          averageRating={averageRating}
        />
      </div>

      <BookingSummarySidebar
        spaceName={space.name}
        date={date}
        durationHours={durationHours}
        selectedSlots={selectedSlots}
        selectedAddonDetails={selectedAddonDetails}
        roomSubtotal={roomSubtotal}
        addonsSubtotal={addonsSubtotal}
        totalPrice={totalPrice}
        userName={session?.user?.name}
        onBookAttempt={handleBookAttempt}
      />
    </div>
  );
}
