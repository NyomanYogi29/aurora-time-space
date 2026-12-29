"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type {
  CreateVenueRequest,
  UpdateVenueRequest,
  VenueDto,
} from "@aurora/types";
import { Button } from "@aurora/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@aurora/ui/components/ui/dialog";
import { Input } from "@aurora/ui/components/ui/input";

interface AddNewVenueProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateVenue?: (payload: CreateVenueRequest) => Promise<void> | void;
  onUpdateVenue?: (
    venueId: string,
    payload: UpdateVenueRequest,
  ) => Promise<void> | void;
  initialVenue?: VenueDto | null;
}

export function AddNewVenue({
  open,
  onOpenChange,
  onCreateVenue,
  onUpdateVenue,
  initialVenue = null,
}: AddNewVenueProps) {
  const t = useTranslations("vendorModals.venue");
  const tCommon = useTranslations("common");
  const isEditMode = Boolean(initialVenue);
  const syncKey = `${open ? "open" : "closed"}-${initialVenue?.id ?? "new"}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);

  const [name, setName] = useState(initialVenue?.name ?? "");
  const [city, setCity] = useState(initialVenue?.city ?? "");
  const [address, setAddress] = useState(initialVenue?.address ?? "");
  const [description, setDescription] = useState(
    initialVenue?.description ?? "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (open) {
      setName(initialVenue?.name ?? "");
      setCity(initialVenue?.city ?? "");
      setAddress(initialVenue?.address ?? "");
      setDescription(initialVenue?.description ?? "");
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim() || !address.trim() || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const trimmedDesc = description.trim();
      if (isEditMode && initialVenue && onUpdateVenue) {
        await onUpdateVenue(initialVenue.id, {
          name: name.trim(),
          city: city.trim(),
          address: address.trim(),
          ...(trimmedDesc ? { description: trimmedDesc } : {}),
        });
      } else if (onCreateVenue) {
        await onCreateVenue({
          name: name.trim(),
          city: city.trim(),
          address: address.trim(),
          ...(trimmedDesc ? { description: trimmedDesc } : {}),
        });
      }
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? t("editTitle") : t("createTitle")}
            </DialogTitle>
            <DialogDescription>{t("desc")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label
              htmlFor="modal-venue-name"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("nameLabel")}
            </label>
            <Input
              id="modal-venue-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="modal-venue-city"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("cityLabel")}
            </label>
            <Input
              id="modal-venue-city"
              type="text"
              required
              minLength={2}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t("cityPlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="modal-venue-address"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("addressLabel")}
            </label>
            <Input
              id="modal-venue-address"
              type="text"
              required
              minLength={5}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t("addressPlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="modal-venue-desc"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("descLabel")}
            </label>
            <textarea
              id="modal-venue-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("descPlaceholder")}
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 min-h-10 text-xs font-medium"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-10 text-xs font-semibold"
            >
              {isSubmitting
                ? t("saving")
                : isEditMode
                  ? t("saveChanges")
                  : t("saveNew")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
