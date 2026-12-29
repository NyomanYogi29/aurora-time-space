"use client";

import { useLocale, useTranslations } from "next-intl";
import type { SpaceCategory } from "@aurora/types";
import { formatCurrencyRp } from "@/lib/format";

interface SpacesFilterSidebarProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: "ALL" | SpaceCategory;
  onCategoryChange: (value: "ALL" | SpaceCategory) => void;
  city: string;
  onCityChange: (value: string) => void;
  maxBudget: number;
  onMaxBudgetChange: (value: number) => void;
  onReset: () => void;
}

export function SpacesFilterSidebar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  city,
  onCityChange,
  maxBudget,
  onMaxBudgetChange,
  onReset,
}: SpacesFilterSidebarProps) {
  const locale = useLocale();
  const t = useTranslations("spaces.filters");
  const tCategory = useTranslations("enums.spaceCategory");

  return (
    <aside className="w-full lg:w-65 shrink-0 p-5 rounded-lg border border-(--border-subtle) bg-(--bg-surface) space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-(--border-subtle)">
        <h2 className="text-xs font-semibold text-(--text-primary)">
          {t("title")}
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="min-h-11 px-2.5 rounded-md text-xs font-semibold text-(--text-primary) hover:bg-(--bg-subtle) underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          {t("reset")}
        </button>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="spaces-search-input"
          className="block text-xs font-medium text-(--text-primary)"
        >
          {t("searchLabel")}
        </label>
        <input
          id="spaces-search-input"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="min-h-11 w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="block text-xs font-medium text-(--text-primary)">
          {t("categoryLabel")}
        </legend>
        <div className="space-y-1.5 text-[13px] text-(--text-secondary)">
          {(
            ["ALL", "MEETING_ROOM", "COWORKING_SPACE", "MUSIC_STUDIO"] as const
          ).map((cat) => (
            <label
              key={cat}
              className="min-h-9 flex items-center gap-2 cursor-pointer"
            >
              <input
                type="radio"
                name="category"
                checked={category === cat}
                onChange={() => onCategoryChange(cat)}
                className="accent-(--accent-primary)"
              />
              <span>
                {cat === "ALL" ? t("allCategories") : tCategory(cat)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <label
          htmlFor="spaces-city-select"
          className="block text-xs font-medium text-(--text-primary)"
        >
          {t("cityLabel")}
        </label>
        <select
          id="spaces-city-select"
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          className="min-h-11 w-full px-3 py-2 text-[13px] rounded-lg border border-(--border-subtle) bg-(--bg-canvas) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        >
          <option value="ALL">{t("allCities")}</option>
          <option value="Denpasar">Denpasar</option>
          <option value="Badung">Badung</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <label
            htmlFor="spaces-budget-range"
            className="font-medium text-(--text-primary)"
          >
            {t("maxBudgetLabel")}
          </label>
          <span className="font-mono-tabular font-semibold text-(--text-primary)">
            {formatCurrencyRp(maxBudget, locale)}
          </span>
        </div>
        <input
          id="spaces-budget-range"
          type="range"
          min={50000}
          max={500000}
          step={15000}
          value={maxBudget}
          onChange={(e) => onMaxBudgetChange(Number(e.target.value))}
          className="w-full accent-(--accent-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-primary)"
        />
      </div>
    </aside>
  );
}
