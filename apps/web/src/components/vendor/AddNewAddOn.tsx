"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@aurora/ui/components/ui/button";
import { Input } from "@aurora/ui/components/ui/input";
import { Select } from "@aurora/ui/components/ui/select";
import { type AdditionalItem } from "@/data/mockData";

interface AddNewAddOnFormProps {
  onAddAddon: (item: AdditionalItem) => void;
}

export function AddNewAddOn({ onAddAddon }: AddNewAddOnFormProps) {
  const [addonName, setAddonName] = useState("");
  const [addonPrice, setAddonPrice] = useState("25000");
  const [addonBilling, setAddonBilling] = useState<"PER_SESSION" | "PER_HOUR">(
    "PER_SESSION",
  );
  const [addonMaxQty, setAddonMaxQty] = useState("3");
  const [addonNotes, setAddonNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addonName.trim()) return;

    const newItem: AdditionalItem = {
      id: `addon-${Date.now()}`,
      name: addonName.trim(),
      unitLabel: addonBilling === "PER_HOUR" ? "per jam" : "per sesi",
      price: Number(addonPrice) || 20000,
      billingType: addonBilling,
      maxQty: Math.max(1, Number(addonMaxQty) || 1),
      notes: addonNotes.trim() || undefined,
    };

    onAddAddon(newItem);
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
            min={5000}
            step={5000}
            required
            value={addonPrice}
            onChange={(e) => setAddonPrice(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addon-billing"
            className="block text-[11px] font-medium text-(--text-secondary)"
          >
            Skema Hitungan Tarif
          </label>
          <Select
            id="addon-billing"
            value={addonBilling}
            onChange={(e) =>
              setAddonBilling(e.target.value as "PER_SESSION" | "PER_HOUR")
            }
          >
            <option value="PER_SESSION">Flat per Sesi Booking</option>
            <option value="PER_HOUR">Dikalikan Durasi Jam Sewa</option>
          </Select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="addon-max-qty"
            className="block text-[11px] font-medium text-(--text-secondary)"
          >
            Stok / Maksimal Qty
          </label>
          <Input
            id="addon-max-qty"
            type="number"
            min={1}
            max={50}
            value={addonMaxQty}
            onChange={(e) => setAddonMaxQty(e.target.value)}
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
          placeholder="Contoh: Sudah termasuk baterai cadangan & receiver USB-C"
        />
      </div>

      <Button
        type="submit"
        className="min-h-10 px-4 bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 text-xs font-semibold"
      >
        Simpan Alat Tambahan
      </Button>
    </form>
  );
}
