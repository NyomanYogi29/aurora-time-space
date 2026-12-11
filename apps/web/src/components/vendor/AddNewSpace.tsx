'use client';

import { useState } from 'react';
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

interface AddNewSpaceProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateSpace: (space: VendorVenueSubmission) => void;
  defaultPrice?: string;
  submitLabel?: string;
}

export function AddNewSpace({
  open,
  onOpenChange,
  onCreateSpace,
  defaultPrice = '120000',
  submitLabel = 'Kirim Pengajuan',
}: AddNewSpaceProps) {
  const [spaceName, setSpaceName] = useState('');
  const [category, setCategory] = useState<SpaceCategory>('MEETING_ROOM');
  const [pricePerHour, setPricePerHour] = useState(defaultPrice);
  const [capacity, setCapacity] = useState('8');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spaceName.trim()) return;

    const trimmedName = spaceName.trim();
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
      addons: [...ADDITIONAL_ITEMS_BY_CATEGORY[category]],
    };

    onCreateSpace(created);
    setSpaceName('');
    setCategory('MEETING_ROOM');
    setPricePerHour(defaultPrice);
    setCapacity('8');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Ajukan Unit Ruangan Baru</DialogTitle>
            <DialogDescription>
              Lengkapi informasi unit ruangan untuk ditinjau Admin sebelum tampil di katalog.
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
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
