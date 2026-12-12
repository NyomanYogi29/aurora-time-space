'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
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

interface ReviewModalDialogProps {
  booking: BookingItem | null;
  onOpenChange: (open: boolean) => void;
  onSubmitReview: (booking: BookingItem, rating: number, comment: string) => void;
}

export function ReviewModalDialog({
  booking,
  onOpenChange,
  onSubmitReview,
}: ReviewModalDialogProps) {
  const [ratingInput, setRatingInput] = useState<number>(5);
  const [commentInput, setCommentInput] = useState<string>('');

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setRatingInput(5);
      setCommentInput('');
    }
    onOpenChange(open);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking || !commentInput.trim()) return;
    onSubmitReview(booking, ratingInput, commentInput.trim());
    setRatingInput(5);
    setCommentInput('');
  };

  return (
    <Dialog open={booking !== null} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        {booking && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <DialogHeader>
              <span className="text-[11px] font-semibold text-(--text-muted)">
                Ulasan Sesi #{booking.bookingCode}
              </span>
              <DialogTitle className="text-lg">{booking.space.name}</DialogTitle>
              <DialogDescription>{booking.date}</DialogDescription>
            </DialogHeader>

            <fieldset className="space-y-1.5">
              <legend className="block text-xs font-medium text-(--text-primary)">
                Penilaian Kualitas Ruangan &amp; Fasilitas
              </legend>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Beri ${star} bintang`}
                    onClick={() => setRatingInput(star)}
                    className={`inline-flex items-center justify-center min-w-11 min-h-11 rounded-md border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary) ${
                      star <= ratingInput
                        ? 'border-(--status-warning-text)/40 bg-(--status-warning-bg) text-(--status-warning-text)'
                        : 'border-(--border-subtle) bg-(--bg-subtle) text-(--text-muted)'
                    }`}
                  >
                    <Star
                      className={`size-4 ${star <= ratingInput ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono-tabular text-xs font-semibold text-(--text-secondary)">
                  {ratingInput} / 5
                </span>
              </div>
            </fieldset>

            <div className="space-y-1.5">
              <label
                htmlFor="review-comment"
                className="block text-xs font-medium text-(--text-primary)"
              >
                Pengalaman Anda Menggunakan Ruangan
              </label>
              <textarea
                id="review-comment"
                rows={4}
                required
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Ceritakan kebersihan ruangan, kestabilan Wi-Fi, atau kelengkapan alat tambahan yang Anda gunakan..."
                className="w-full rounded-md border border-(--border-subtle) bg-(--bg-canvas) p-3 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                className="text-xs"
              >
                Batal
              </Button>
              <Button type="submit" className="text-xs font-semibold">
                Kirim Ulasan
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
