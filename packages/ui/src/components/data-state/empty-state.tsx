import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@aurora/ui/lib/utils";

export interface EmptyStateProps {
  /** Custom illustration or icon; defaults to an inbox icon. */
  icon?: ReactNode;
  /** Primary empty-state heading. */
  title?: string;
  /** Supporting explanation for why no data is shown. */
  description?: string;
  /** Primary CTA button or link to resolve the empty state. */
  action?: ReactNode;
  className?: string;
}

/**
 * State 3 (Empty State): displays an illustration/icon, helpful copy,
 * and a primary action slot when the API returns 0 items.
 */
export function EmptyState({
  icon,
  title = "Belum ada data",
  description = "Data yang Anda cari belum tersedia saat ini.",
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon ?? <Inbox className="size-6" aria-hidden="true" />}
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
