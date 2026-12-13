"use client";

import { useState, type FormEvent } from "react";
import type { AddOnPricingUnit, CreateAddOnRequest } from "@aurora/types";
import { Plus } from "lucide-react";
import { Button } from "@aurora/ui/components/ui/button";
import { Input } from "@aurora/ui/components/ui/input";
import { Select } from "@aurora/ui/components/ui/select";

interface AddNewAddOnFormProps {
  isSubmitting?: boolean;
  onAddAddon: (item: CreateAddOnRequest) => Promise<void> | void;
}

export function AddNewAddOn({
  isSubmitting = false,
  onAddAddon,
}: AddNewAddOnFormProps) {
  const [addonName, setAddonName] = useState("");
  const [addonPrice, setAddonPrice] = useState("25000");
  const [addonBilling, setAddonBilling] =
    useState<AddOnPricingUnit>("PER_BOOKING");
  const [addonMaxQty, setAddonMaxQty] = useState("3");
  const [addonNotes, setAddonNotes] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!addonName.trim() || isSubmitting) return;

    await onAddAddon({
      name: addonName.trim(),
      price: Number(addonPrice) || 20000,
      pricingUnit: addonBilling,
      maxQty: Math.max(1, Number(addonMaxQty) || 1),
      description: addonNotes.trim() || undefined,
      isActive: true,
    });

    setAddonName("");
    setAddonNotes("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="pt-4 border-t border-(--border-subtle) space-y-4"
    >
      <h3 className="text-xs font-semibold text-(--text-primary) inline-flex items-center gap-1.5">
        <Plus className="size-3.5" aria-hidden="true" />
        Tambah Alat / Layanan Baru ke Ruangan Ini
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label
            htmlFor="addon-name"
            className="block text-[11px] font-medium text-(--text-secondary)"
          >
            Nama Alat / Layanan
          </label>
          <Input
            id="addon-name"
            type="text"
            required
            value={addonName}
            onChange={(e) => setAddonName(e.target.value)}
            placeholder="Contoh: Wireless Clip-on Mic"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addon-price"
            className="block text-[11px] font-medium text-(--text-secondary)"
          >
            Tarif Sewa (Rp)
          </label>
          <Input
            id="addon-price"
            type="number"
            min={1000}
            step={1000}
            required
            value={addonPrice}
            onChange={(e) => setAddonPrice(e.target.value)}
            className="font-mono-tabular"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addon-billing"
            className="block text-[11px] font-medium text-(--text-secondary)"
          >
            Skema Hitung
          </label>
          <Select
            id="addon-billing"
            value={addonBilling}
            onChange={(e) =>
              setAddonBilling(e.target.value as AddOnPricingUnit)
            }
          >
            <option value="PER_BOOKING">Flat per Sesi</option>
            <option value="PER_HOUR">Per Jam</option>
          </Select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addon-max-qty"
            className="block text-[11px] font-medium text-(--text-secondary)"
          >
            Maksimal Unit per Booking
          </label>
          <Input
            id="addon-max-qty"
            type="number"
            min={1}
            max={50}
            required
            value={addonMaxQty}
            onChange={(e) => setAddonMaxQty(e.target.value)}
            className="font-mono-tabular"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="addon-notes"
          className="block text-[11px] font-medium text-(--text-secondary)"
        >
          Catatan Spesifikasi (Opsional)
        </label>
        <Input
          id="addon-notes"
          type="text"
          value={addonNotes}
          onChange={(e) => setAddonNotes(e.target.value)}
          placeholder="Contoh: Sudah termasuk 2 baterai cadangan"
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="min-h-10 px-4 text-xs font-semibold"
      >
        <Plus className="size-3.5" aria-hidden="true" />
        {isSubmitting ? "Menyimpan..." : "Simpan Alat Tambahan"}
      </Button>
    </form>
  );
}
