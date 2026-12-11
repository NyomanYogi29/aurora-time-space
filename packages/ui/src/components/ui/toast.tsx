"use client";

import { Toast } from "@base-ui/react/toast";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@aurora/ui/lib/utils";

type ToastType = "success" | "error" | "info";

const toastManager = Toast.createToastManager();

const toast = {
  success: (description: string, title?: string) =>
    toastManager.add({
      title,
      description,
      type: "success",
      timeout: 5000,
    }),
  error: (description: string, title?: string) =>
    toastManager.add({
      title,
      description,
      type: "error",
      timeout: 5000,
    }),
  info: (description: string, title?: string) =>
    toastManager.add({
      title,
      description,
      type: "info",
      timeout: 5000,
    }),
};

const TOAST_STYLES: Record<ToastType, string> = {
  success:
    "border-(--status-success-text)/25 bg-(--status-success-bg) text-(--status-success-text)",
  error:
    "border-(--status-danger-text)/25 bg-(--status-danger-bg) text-(--status-danger-text)",
  info: "border-border bg-card text-card-foreground",
};

function ToastIcon({ type }: { type: ToastType }) {
  if (type === "success") {
    return <CheckCircle2 className="size-4 shrink-0 mt-0.5" aria-hidden="true" />;
  }
  if (type === "error") {
    return <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />;
  }
  return <Info className="size-4 shrink-0 mt-0.5" aria-hidden="true" />;
}

function ToastList() {
  const { toasts } = Toast.useToastManager();

  return toasts.map((item) => {
    const type: ToastType =
      item.type === "success" || item.type === "error" ? item.type : "info";

    return (
      <Toast.Root
        key={item.id}
        toast={item}
        className={cn(
          "pointer-events-auto flex w-full items-start gap-2.5 rounded-lg border p-3.5 text-xs shadow-lg transition-all duration-200",
          "data-starting-style:translate-y-2 data-starting-style:opacity-0",
          "data-ending-style:translate-y-2 data-ending-style:opacity-0",
          TOAST_STYLES[type]
        )}
      >
        <ToastIcon type={type} />
        <Toast.Content className="flex-1 space-y-0.5">
          {item.title && (
            <Toast.Title className="font-semibold leading-snug">
              {item.title}
            </Toast.Title>
          )}
          <Toast.Description className="font-medium leading-relaxed">
            {item.description}
          </Toast.Description>
        </Toast.Content>
        <Toast.Close
          aria-label="Tutup notifikasi"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md opacity-70 transition hover:bg-black/10 hover:opacity-100 cursor-pointer"
        >
          <X className="size-3.5" aria-hidden="true" />
        </Toast.Close>
      </Toast.Root>
    );
  });
}

function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager} timeout={5000} limit={3}>
      <Toast.Portal>
        <Toast.Viewport
          aria-label="Notifikasi"
          className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none"
        >
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

export { Toaster, toast, toastManager };
