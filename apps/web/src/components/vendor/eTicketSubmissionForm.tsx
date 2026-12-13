"use client";

import { useState, type FormEvent } from "react";
import { TicketCheck } from "lucide-react";
import { Button } from "@aurora/ui/components/ui/button";
import { Card } from "@aurora/ui/components/ui/card";
import { Input } from "@aurora/ui/components/ui/input";

interface ETicketSubmissionFormProps {
  onVerifyCode: (code: string) => Promise<boolean> | boolean;
}

export function ETicketSubmissionForm({
  onVerifyCode,
}: ETicketSubmissionFormProps) {
  const [ticketCodeInput, setTicketCodeInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ticketCodeInput.trim() || isVerifying) return;

    setIsVerifying(true);
    try {
      const isSuccess = await onVerifyCode(ticketCodeInput);
      if (isSuccess) {
        setTicketCodeInput("");
      }
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-(--text-primary)">
          Validasi Check-in E-Ticket Penyewa
        </h2>
        <p className="text-xs text-(--text-muted) mt-0.5">
          Masukkan kode booking yang ditunjukkan penyewa (contoh:{" "}
          <code className="font-mono-tabular">ATS-2026-8841</code>).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-3 max-w-lg"
      >
        <Input
          type="text"
          aria-label="Kode booking penyewa"
          value={ticketCodeInput}
          onChange={(e) => setTicketCodeInput(e.target.value)}
          placeholder="Ketik kode booking (ATS-2026-...)"
          className="flex-1 font-mono-tabular uppercase"
        />
        <Button
          type="submit"
          disabled={isVerifying}
          className="min-h-10 px-4 bg-(--text-primary) text-(--bg-surface) hover:bg-(--text-primary)/90 text-xs font-semibold"
        >
          <TicketCheck className="size-3.5" aria-hidden="true" />
          {isVerifying ? "Memverifikasi..." : "Verifikasi Tiket"}
        </Button>
      </form>
    </Card>
  );
}
