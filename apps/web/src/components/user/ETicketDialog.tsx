'use client';

import { Button } from '@aurora/ui/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@aurora/ui/components/ui/dialog';
import type { BookingItem } from '@/data/mockBookings';

interface ETicketDialogProps {
  ticket: BookingItem | null;
  customerName: string;
  onOpenChange: (open: boolean) => void;
}

export function ETicketDialog({
  ticket,
  customerName,
  onOpenChange,
}: ETicketDialogProps) {
  return (
    <Dialog open={ticket !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md space-y-5">
        {ticket && (
          <>
            <DialogHeader>
              <span className="text-[11px] font-semibold text-(--status-success-text)">
                E-Ticket Terkonfirmasi
              </span>
              <DialogTitle className="text-lg">{ticket.space.name}</DialogTitle>
              <DialogDescription>{ticket.space.venueName}</DialogDescription>
            </DialogHeader>

            <div className="p-4 rounded-lg bg-(--bg-subtle) border border-dashed border-(--border-subtle) text-center space-y-1">
              <div className="text-[11px] text-(--text-muted)">
                Kode Check-in Lokasi
              </div>
              <div className="text-2xl font-bold font-mono-tabular tracking-wider text-(--text-primary)">
                {ticket.bookingCode}
              </div>
              <div className="text-[11px] text-(--text-muted)">
                Tunjukkan kode ini kepada petugas resepsionis saat tiba
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Nama Penyewa</span>
                <span className="font-medium text-(--text-primary)">
                  {customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Tanggal</span>
                <span className="font-medium text-(--text-primary)">
                  {ticket.date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Waktu Sewa</span>
                <span className="font-mono-tabular font-medium text-(--text-primary)">
                  {ticket.startTime} – {ticket.endTime} WITA
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-(--text-muted)">Alamat Lokasi</span>
                <span className="font-medium text-(--text-primary) text-right max-w-52">
                  {ticket.space.address}, {ticket.space.city}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-(--border-subtle)">
                <span className="text-(--text-muted)">Status Pembayaran</span>
                <span className="font-semibold text-(--status-success-text)">
                  Lunas ({ticket.paymentMethod})
                </span>
              </div>
            </div>

            <DialogFooter className="border-t-0 pt-0">
              <Button
                type="button"
                onClick={() => onOpenChange(false)}
                className="w-full min-h-10 bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 text-xs font-semibold"
              >
                Selesai
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
