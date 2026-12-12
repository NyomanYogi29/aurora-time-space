'use client';

import { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Button } from '@aurora/ui/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@aurora/ui/components/ui/dialog';
import { Input } from '@aurora/ui/components/ui/input';
import { Select } from '@aurora/ui/components/ui/select';
import {
  ADDITIONAL_ITEMS_BY_CATEGORY,
  type SpaceCategory,
} from '@/data/mockData';
import type { VendorVenueSubmission } from '@/data/mockOperations';

const MAX_SPACE_IMAGES = 3;

interface SpaceImageDraft {
  id: string;
  url: string;
  name: string;
}

interface AddNewSpaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateSpace?: (space: VendorVenueSubmission) => void;
  onUpdateSpace?: (space: VendorVenueSubmission) => void;
  initialSpace?: VendorVenueSubmission | null;
  defaultPrice?: string;
  submitLabel?: string;
}

function toImageDrafts(urls?: string[]): SpaceImageDraft[] {
  return (urls ?? []).slice(0, MAX_SPACE_IMAGES).map((url, index) => ({
    id: `existing-${index}-${url.slice(-12)}`,
    url,
    name: `Gambar ${index + 1}`,
  }));
}

export function AddNewSpace({
  open,
  onOpenChange,
  onCreateSpace,
  onUpdateSpace,
  initialSpace = null,
  defaultPrice = '120000',
  submitLabel,
}: AddNewSpaceProps) {
  const isEditMode = Boolean(initialSpace);
  const syncKey = `${open ? 'open' : 'closed'}-${initialSpace?.id ?? 'new'}`;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);

  const [spaceName, setSpaceName] = useState(initialSpace?.spaceName ?? '');
  const [category, setCategory] = useState<SpaceCategory>(
    initialSpace?.category ?? 'MEETING_ROOM',
  );
  const [pricePerHour, setPricePerHour] = useState(
    initialSpace ? String(initialSpace.pricePerHour) : defaultPrice,
  );
  const [capacity, setCapacity] = useState(
    initialSpace ? String(initialSpace.capacity) : '8',
  );
  const [images, setImages] = useState<SpaceImageDraft[]>(() =>
    toImageDrafts(initialSpace?.images),
  );
  const [imageLimitNotice, setImageLimitNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (open) {
      setSpaceName(initialSpace?.spaceName ?? '');
      setCategory(initialSpace?.category ?? 'MEETING_ROOM');
      setPricePerHour(
        initialSpace ? String(initialSpace.pricePerHour) : defaultPrice,
      );
      setCapacity(initialSpace ? String(initialSpace.capacity) : '8');
      setImages(toImageDrafts(initialSpace?.images));
      setImageLimitNotice(null);
    }
  }

  const handleSelectImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remainingSlots = MAX_SPACE_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setImageLimitNotice(
        `Maksimal ${MAX_SPACE_IMAGES} gambar ruangan sudah tercapai.`,
      );
      e.target.value = '';
      return;
    }

    const acceptedFiles = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setImageLimitNotice(
        `Hanya ${remainingSlots} gambar pertama yang ditambahkan (maksimal ${MAX_SPACE_IMAGES} gambar).`,
      );
    } else {
      setImageLimitNotice(null);
    }

    const nextDrafts: SpaceImageDraft[] = acceptedFiles.map((file, idx) => ({
      id: `upload-${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setImages((prev) => [...prev, ...nextDrafts]);
    e.target.value = '';
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((item) => item.id !== id));
    setImageLimitNotice(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceName.trim()) return;

    const trimmedName = spaceName.trim();
    const imageUrls = images.map((img) => img.url);

    if (isEditMode && initialSpace) {
      const updated: VendorVenueSubmission = {
        ...initialSpace,
        slug: trimmedName.toLowerCase().replace(/\s+/g, '-'),
        spaceName: trimmedName,
        category,
        pricePerHour: Number(pricePerHour) || initialSpace.pricePerHour,
        capacity: Number(capacity) || initialSpace.capacity,
        images: imageUrls,
      };
      onUpdateSpace?.(updated);
    } else {
      const created: VendorVenueSubmission = {
        id: `sub-${Date.now()}`,
        slug: trimmedName.toLowerCase().replace(/\s+/g, '-'),
        spaceName: trimmedName,
        venueName: 'Aurora Hub Renon',
        ownerName: 'PT Aurora Ruang Bali',
        city: 'Denpasar',
        category,
        pricePerHour: Number(pricePerHour) || 100000,
        capacity: Number(capacity) || 6,
        submittedAt: 'Baru saja',
        status: 'PENDING_REVIEW',
        images: imageUrls,
        addons: [...ADDITIONAL_ITEMS_BY_CATEGORY[category]],
      };
      onCreateSpace?.(created);
    }

    onOpenChange(false);
  };

  const resolvedSubmitLabel =
    submitLabel ?? (isEditMode ? 'Simpan Perubahan' : 'Kirim Pengajuan');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? 'Perbarui Unit Ruangan' : 'Ajukan Unit Ruangan Baru'}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? 'Perbarui detail unit ruangan dan foto ruangan Anda (maksimal 3 gambar).'
                : 'Lengkapi informasi unit ruangan untuk ditinjau Admin sebelum tampil di katalog.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1">
            <label
              htmlFor="vendor-space-name"
              className="block text-xs font-medium text-(--text-primary)"
            >
              Nama Ruangan
            </label>
            <Input
              id="vendor-space-name"
              type="text"
              required
              value={spaceName}
              onChange={(e) => setSpaceName(e.target.value)}
              placeholder="Contoh: Arjuna Podcast & Mixing Room"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="vendor-space-category"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Kategori
              </label>
              <Select
                id="vendor-space-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SpaceCategory)}
              >
                <option value="MEETING_ROOM">Meeting Room</option>
                <option value="COWORKING_SPACE">Coworking Space</option>
                <option value="MUSIC_STUDIO">Music Studio</option>
              </Select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="vendor-space-capacity"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Kapasitas (Orang)
              </label>
              <Input
                id="vendor-space-capacity"
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="vendor-space-price"
              className="block text-xs font-medium text-(--text-primary)"
            >
              Tarif per Jam (Rp)
            </label>
            <Input
              id="vendor-space-price"
              type="number"
              min={10000}
              step={5000}
              value={pricePerHour}
              onChange={(e) => setPricePerHour(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="vendor-space-images"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Gambar Ruangan ({images.length}/{MAX_SPACE_IMAGES})
              </label>
              <span className="text-[11px] text-(--text-muted)">
                Maks. {MAX_SPACE_IMAGES} gambar
              </span>
            </div>

            <input
              ref={fileInputRef}
              id="vendor-space-images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleSelectImages}
              disabled={images.length >= MAX_SPACE_IMAGES}
              className="sr-only"
            />

            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {images.map((img, index) => (
                  <div
                    key={img.id}
                    className="relative aspect-square rounded-md overflow-hidden border border-(--border-subtle) bg-(--bg-subtle)"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.name}
                      className="h-full w-full object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        Utama
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      aria-label={`Hapus ${img.name}`}
                      className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black transition cursor-pointer"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {images.length < MAX_SPACE_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-md border border-dashed border-(--border-subtle) bg-(--bg-canvas) px-3 py-4 text-center hover:border-(--accent-primary) transition cursor-pointer flex flex-col items-center justify-center gap-1.5"
              >
                <ImagePlus
                  className="size-5 text-(--text-muted)"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-(--text-primary)">
                  Pilih Gambar Ruangan
                </span>
                <span className="text-[11px] text-(--text-muted)">
                  Tersisa {MAX_SPACE_IMAGES - images.length} slot gambar
                </span>
              </button>
            )}

            {imageLimitNotice && (
              <p className="text-[11px] text-(--status-warning-text)">
                {imageLimitNotice}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="text-xs"
            >
              Batal
            </Button>
            <Button type="submit" className="text-xs font-semibold">
              {resolvedSubmitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
