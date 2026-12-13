import type { BookingSlotInput, BookingStatus } from "@aurora/types";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

export interface BookingDraft {
  spaceSlug: string;
  spaceName: string;
  date: string;
  selectedSlots: BookingSlotInput[];
  selectedAddOns: Record<string, number>;
  notes: string;
}

export interface ActiveBookingState {
  bookingId: string;
  bookingCode: string;
  lockedUntil: string | null;
  paymentUrl: string | null;
  snapToken: string | null;
  status: BookingStatus;
}

interface BookingStoreState {
  draft: BookingDraft | null;
  activeBooking: ActiveBookingState | null;
  setDraft: (partial: Partial<BookingDraft>) => void;
  toggleSlot: (slot: BookingSlotInput) => void;
  setAddOnQty: (additionalItemId: string, quantity: number) => void;
  clearDraft: () => void;
  setActiveBooking: (booking: ActiveBookingState) => void;
  clearActiveBooking: () => void;
}

const EMPTY_DRAFT: BookingDraft = {
  spaceSlug: "",
  spaceName: "",
  date: "",
  selectedSlots: [],
  selectedAddOns: {},
  notes: "",
};

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const sessionStorageSafe = createJSONStorage(() =>
  typeof window !== "undefined" ? window.sessionStorage : noopStorage,
);

export const useBookingStore = create<BookingStoreState>()(
  persist(
    (set) => ({
      draft: null,
      activeBooking: null,

      setDraft: (partial) =>
        set((state) => {
          const isSwitchingSpace =
            partial.spaceSlug !== undefined &&
            state.draft !== null &&
            partial.spaceSlug !== state.draft.spaceSlug;

          const base =
            isSwitchingSpace || !state.draft ? EMPTY_DRAFT : state.draft;

          return {
            draft: {
              ...base,
              ...partial,
              selectedSlots:
                partial.selectedSlots ?? base.selectedSlots,
              selectedAddOns:
                partial.selectedAddOns ?? base.selectedAddOns,
            },
          };
        }),

      toggleSlot: (slot) =>
        set((state) => {
          const currentDraft = state.draft ?? EMPTY_DRAFT;
          const exists = currentDraft.selectedSlots.some(
            (item) =>
              item.startTime === slot.startTime &&
              item.endTime === slot.endTime,
          );

          const nextSlots = exists
            ? currentDraft.selectedSlots.filter(
                (item) =>
                  !(
                    item.startTime === slot.startTime &&
                    item.endTime === slot.endTime
                  ),
              )
            : [...currentDraft.selectedSlots, slot].sort((a, b) =>
                a.startTime.localeCompare(b.startTime),
              );

          return {
            draft: {
              ...currentDraft,
              selectedSlots: nextSlots,
            },
          };
        }),

      setAddOnQty: (additionalItemId, quantity) =>
        set((state) => {
          const currentDraft = state.draft ?? EMPTY_DRAFT;
          const nextAddOns = { ...currentDraft.selectedAddOns };

          if (quantity <= 0) {
            delete nextAddOns[additionalItemId];
          } else {
            nextAddOns[additionalItemId] = Math.floor(quantity);
          }

          return {
            draft: {
              ...currentDraft,
              selectedAddOns: nextAddOns,
            },
          };
        }),

      clearDraft: () => set({ draft: null }),

      setActiveBooking: (booking) => set({ activeBooking: booking }),

      clearActiveBooking: () => set({ activeBooking: null }),
    }),
    {
      name: "aurora-booking-store",
      storage: sessionStorageSafe,
      partialize: (state) => ({
        draft: state.draft,
        activeBooking: state.activeBooking,
      }),
    },
  ),
);
