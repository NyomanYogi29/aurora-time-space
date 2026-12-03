"use client";

import { Fragment, useState, type Key, type ReactNode } from "react";
import { cn } from "@aurora/ui/lib/utils";

const LINE_CLAMP_CLASSES = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
} as const;

export interface OverflowTextProps {
  text: string;
  /** Number of lines before clamping. Defaults to 2. */
  lines?: keyof typeof LINE_CLAMP_CLASSES;
  /** Character threshold before showing the expand/collapse toggle. Defaults to 60. */
  threshold?: number;
  expandable?: boolean;
  className?: string;
}

/**
 * State 5 (Partial / Overflow): clamps long text (60+ chars by default)
 * and optionally lets the user toggle the full content.
 */
export function OverflowText({
  text,
  lines = 2,
  threshold = 60,
  expandable = true,
  className,
}: OverflowTextProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > threshold;

  return (
    <div data-slot="overflow-text" className={cn("space-y-1", className)}>
      <p
        title={isLong && !expanded ? text : undefined}
        className={cn(
          "text-sm text-foreground",
          !expanded && isLong && LINE_CLAMP_CLASSES[lines],
        )}
      >
        {text}
      </p>
      {expandable && isLong ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-xs font-medium text-primary hover:underline"
        >
          {expanded ? "Sembunyikan" : "Selengkapnya"}
        </button>
      ) : null}
    </div>
  );
}

export interface OverflowBadgeListProps<T> {
  items: readonly T[];
  /** Maximum number of visible items before collapsing into a +N badge. */
  maxVisible?: number;
  renderItem: (item: T, index: number) => ReactNode;
  getKey?: (item: T, index: number) => Key;
  className?: string;
}

/**
 * State 5 (Partial / Overflow): renders up to `maxVisible` items and
 * summarizes any remaining items with a `+N` badge.
 */
export function OverflowBadgeList<T>({
  items,
  maxVisible = 3,
  renderItem,
  getKey,
  className,
}: OverflowBadgeListProps<T>) {
  const visibleItems = items.slice(0, maxVisible);
  const remainingCount = items.length - visibleItems.length;

  return (
    <div
      data-slot="overflow-badge-list"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
    >
      {visibleItems.map((item, index) => (
        <Fragment key={getKey ? getKey(item, index) : index}>
          {renderItem(item, index)}
        </Fragment>
      ))}
      {remainingCount > 0 ? (
        <span
          title={items.slice(maxVisible).map(String).join(", ")}
          className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
        >
          +{remainingCount}
        </span>
      ) : null}
    </div>
  );
}
