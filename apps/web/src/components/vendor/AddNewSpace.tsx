"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type {
  AllowedSpaceImageMime,
  CreateSpaceRequest,
  SpaceCategory,
  SpaceSummaryDto,
  UpdateSpaceRequest,
  VenueDto,
} from "@aurora/types";
import { ImagePlus, X } from "lucide-react";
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
import { Select } from "@aurora/ui/components/ui/select";
import { vendorService } from "@/service/vendor.service";

const MAX_SPACE_IMAGES = 3;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set<AllowedSpaceImageMime>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

interface SpaceImageDraft {
  id: string;
  url: string;
  name: string;
}

interface AddNewSpaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  venues: VenueDto[];
  onCreateSpace?: (payload: CreateSpaceRequest) => Promise<void> | void;
  onUpdateSpace?: (
    spaceId: string,
    payload: UpdateSpaceRequest,
  ) => Promise<void> | void;
  initialSpace?: SpaceSummaryDto | null;
  defaultPrice?: string;
  submitLabel?: string;
}

export function AddNewSpace({
  open,
  onOpenChange,
  venues,
  onCreateSpace,
  onUpdateSpace,
  initialSpace = null,
  defaultPrice = "120000",
  submitLabel,
}: AddNewSpaceProps) {
  const t = useTranslations("vendorModals.space");
  const tCommon = useTranslations("common");
  const tCategory = useTranslations("enums.spaceCategory");
  const isEditMode = Boolean(initialSpace);
  const syncKey = `${open ? "open" : "closed"}-${initialSpace?.id ?? "new"}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);

  const [venueId, setVenueId] = useState(
    initialSpace?.venue.id ?? venues[0]?.id ?? "",
  );
  const [spaceName, setSpaceName] = useState(initialSpace?.name ?? "");
  const [description, setDescription] = useState(
    initialSpace?.description ?? "",
  );
  const [category, setCategory] = useState<SpaceCategory>(
    initialSpace?.category ?? "MEETING_ROOM",
  );
  const [pricePerHour, setPricePerHour] = useState(
    initialSpace ? String(initialSpace.pricePerHour) : defaultPrice,
  );
  const [capacity, setCapacity] = useState(
    initialSpace ? String(initialSpace.capacity) : "8",
  );
  const [images, setImages] = useState<SpaceImageDraft[]>(() =>
    initialSpace?.primaryImage
      ? [
          {
            id: `existing-${initialSpace.id}`,
            url: initialSpace.primaryImage,
            name: t("defaultPhotoName"),
          },
        ]
      : [],
  );
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (open) {
      setVenueId(initialSpace?.venue.id ?? venues[0]?.id ?? "");
      setSpaceName(initialSpace?.name ?? "");
      setDescription(initialSpace?.description ?? "");
      setCategory(initialSpace?.category ?? "MEETING_ROOM");
      setPricePerHour(
        initialSpace ? String(initialSpace.pricePerHour) : defaultPrice,
      );
      setCapacity(initialSpace ? String(initialSpace.capacity) : "8");
      setImages(
        initialSpace?.primaryImage
          ? [
              {
                id: `existing-${initialSpace.id}`,
                url: initialSpace.primaryImage,
                name: t("defaultPhotoName"),
              },
            ]
          : [],
      );
      setImageNotice(null);
    }
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setImageNotice(null);
    }
    onOpenChange(nextOpen);
  };

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remaining = MAX_SPACE_IMAGES - images.length;
    if (remaining <= 0) {
      setImageNotice(t("maxPhotosNotice", { max: MAX_SPACE_IMAGES }));
      e.target.value = "";
      return;
    }

    const selectedFiles = Array.from(fileList).slice(0, remaining);
    setIsUploading(true);
    setImageNotice(null);

    const uploaded: SpaceImageDraft[] = [];
    for (const file of selectedFiles) {
      if (!ALLOWED_MIME.has(file.type as AllowedSpaceImageMime)) {
        setImageNotice(t("invalidFormatNotice"));
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setImageNotice(t("maxSizeNotice", { name: file.name }));
        continue;
      }

      try {
        const presigned = await vendorService.presignSpaceImage({
          fileName: file.name,
          contentType: file.type as AllowedSpaceImageMime,
          fileSize: file.size,
          spaceId: initialSpace?.id,
        });

        const uploadRes = await fetch(presigned.uploadUrl, {
          method: presigned.method || "PUT",
          headers: presigned.headers,
          body: file,
        });

        if (!uploadRes.ok) {
          throw new Error(t("uploadHttpError", { status: uploadRes.status }));
        }

        uploaded.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          url: presigned.publicUrl,
          name: file.name,
        });
      } catch (err) {
        setImageNotice(
          err instanceof Error ? err.message : t("uploadError"),
        );
      }
    }

    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded].slice(0, MAX_SPACE_IMAGES));
    }

    setIsUploading(false);
    e.target.value = "";
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    setImageNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!spaceName.trim() || isSubmitting || isUploading) return;

    const primaryImage =
      images[0]?.url ||
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80";
    const extraImages = images.slice(1).map((img) => img.url);

    setIsSubmitting(true);
    try {
      if (isEditMode && initialSpace && onUpdateSpace) {
        await onUpdateSpace(initialSpace.id, {
          name: spaceName.trim(),
          description:
            description.trim() ||
            `${spaceName.trim()} — ${initialSpace.venue.name}.`,
          category,
          pricePerHour: Number(pricePerHour) || 100000,
          capacity: Math.max(1, Number(capacity) || 4),
          primaryImage,
          ...(extraImages.length > 0 ? { images: extraImages } : {}),
        });
      } else if (onCreateSpace) {
        await onCreateSpace({
          venueId: venueId || venues[0]?.id || "",
          name: spaceName.trim(),
          description: description.trim() || spaceName.trim(),
          category,
          pricePerHour: Number(pricePerHour) || 100000,
          capacity: Math.max(1, Number(capacity) || 4),
          primaryImage,
          ...(extraImages.length > 0 ? { images: extraImages } : {}),
        });
      }
      handleOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? t("editTitle") : t("createTitle")}
            </DialogTitle>
            <DialogDescription>
              {isEditMode ? t("editDesc") : t("createDesc")}
            </DialogDescription>
          </DialogHeader>

          {!isEditMode && venues.length > 0 && (
            <div className="space-y-1.5">
              <label
                htmlFor="modal-space-venue"
                className="block text-xs font-medium text-(--text-primary)"
              >
                {t("venueLabel")}
              </label>
              <Select
                id="modal-space-venue"
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.city})
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="modal-space-name"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("nameLabel")}
            </label>
            <Input
              id="modal-space-name"
              type="text"
              required
              value={spaceName}
              onChange={(e) => setSpaceName(e.target.value)}
              placeholder={t("namePlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="modal-space-desc"
              className="block text-xs font-medium text-(--text-primary)"
            >
              {t("descLabel")}
            </label>
            <textarea
              id="modal-space-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("descPlaceholder")}
              className="w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="modal-space-category"
                className="block text-xs font-medium text-(--text-primary)"
              >
                {t("categoryLabel")}
              </label>
              <Select
                id="modal-space-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SpaceCategory)}
              >
                <option value="MEETING_ROOM">
                  {tCategory("MEETING_ROOM")}
                </option>
                <option value="COWORKING_SPACE">
                  {tCategory("COWORKING_SPACE")}
                </option>
                <option value="MUSIC_STUDIO">
                  {tCategory("MUSIC_STUDIO")}
                </option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-space-price"
                className="block text-xs font-medium text-(--text-primary)"
              >
                {t("priceLabel")}
              </label>
              <Input
                id="modal-space-price"
                type="number"
                min={10000}
                step={5000}
                required
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                className="font-mono-tabular"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-space-capacity"
                className="block text-xs font-medium text-(--text-primary)"
              >
                {t("capacityLabel")}
              </label>
              <Input
                id="modal-space-capacity"
                type="number"
                min={1}
                max={200}
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="font-mono-tabular"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-(--text-primary)">
                {t("photosLabel", { max: MAX_SPACE_IMAGES })}
              </span>
              <span className="text-[11px] font-mono-tabular text-(--text-muted)">
                {t("photosCount", {
                  count: images.length,
                  max: MAX_SPACE_IMAGES,
                })}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />

            <div className="grid grid-cols-3 gap-2.5">
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className="group relative aspect-video rounded-md overflow-hidden border border-(--border-subtle) bg-(--bg-subtle)"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.name}
                    className="h-full w-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-(--text-primary)/80 px-1.5 py-0.5 text-[10px] font-medium text-(--bg-surface)">
                      {t("primaryBadge")}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label={t("removePhotoAria", { name: img.name })}
                    onClick={() => handleRemoveImage(img.id)}
                    className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-(--text-primary)/80 text-(--bg-surface) hover:bg-(--text-primary) transition cursor-pointer"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {images.length < MAX_SPACE_IMAGES && (
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-video flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-(--border-subtle) bg-(--bg-subtle)/50 hover:bg-(--bg-subtle) text-(--text-muted) hover:text-(--text-primary) transition cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="size-4" aria-hidden="true" />
                  <span className="text-[11px] font-medium">
                    {isUploading ? t("uploading") : t("addPhoto")}
                  </span>
                </button>
              )}
            </div>

            {imageNotice && (
              <p className="text-[11px] font-medium text-(--status-warning-text)">
                {imageNotice}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="flex-1 min-h-10 text-xs font-medium"
            >
              {tCommon("cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="flex-1 min-h-10 text-xs font-semibold"
            >
              {isSubmitting
                ? t("saving")
                : (submitLabel ??
                  (isEditMode ? t("saveChanges") : t("submitNew")))}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
