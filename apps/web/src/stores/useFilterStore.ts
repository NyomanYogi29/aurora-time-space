import type {
  SpaceCategory,
  SpaceListQuery,
  SpaceSortOption,
} from "@aurora/types";
import { create } from "zustand";

const VALID_CATEGORIES = new Set<SpaceCategory>([
  "MEETING_ROOM",
  "COWORKING_SPACE",
  "MUSIC_STUDIO",
]);

const VALID_SORTS = new Set<SpaceSortOption>([
  "popular",
  "rating",
  "price_asc",
  "price_desc",
  "newest",
]);

export interface FilterState {
  search: string;
  category: SpaceCategory | null;
  city: string;
  minCapacity: number | null;
  maxPrice: number | null;
  minRating: number | null;
  sort: SpaceSortOption;
  page: number;
}

interface FilterStoreState extends FilterState {
  setSearch: (search: string) => void;
  setCategory: (category: SpaceCategory | null) => void;
  setCity: (city: string) => void;
  setMinCapacity: (minCapacity: number | null) => void;
  setMaxPrice: (maxPrice: number | null) => void;
  setMinRating: (minRating: number | null) => void;
  setSort: (sort: SpaceSortOption) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
  syncFromSearchParams: (
    params: Pick<URLSearchParams, "get">,
  ) => void;
  toQueryParams: (perPage?: number) => SpaceListQuery;
  toQueryString: () => string;
}

const DEFAULT_FILTERS: FilterState = {
  search: "",
  category: null,
  city: "",
  minCapacity: null,
  maxPrice: null,
  minRating: null,
  sort: "popular",
  page: 1,
};

function parsePositiveNumber(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

export const useFilterStore = create<FilterStoreState>((set, get) => ({
  ...DEFAULT_FILTERS,

  setSearch: (search) => set({ search, page: 1 }),
  setCategory: (category) => set({ category, page: 1 }),
  setCity: (city) => set({ city, page: 1 }),
  setMinCapacity: (minCapacity) => set({ minCapacity, page: 1 }),
  setMaxPrice: (maxPrice) => set({ maxPrice, page: 1 }),
  setMinRating: (minRating) => set({ minRating, page: 1 }),
  setSort: (sort) => set({ sort, page: 1 }),
  setPage: (page) => set({ page: Math.max(1, page) }),

  resetFilters: () => set({ ...DEFAULT_FILTERS }),

  syncFromSearchParams: (params) => {
    const rawCategory = params.get("category");
    const category =
      rawCategory && VALID_CATEGORIES.has(rawCategory as SpaceCategory)
        ? (rawCategory as SpaceCategory)
        : null;

    const rawSort = params.get("sort");
    const sort =
      rawSort && VALID_SORTS.has(rawSort as SpaceSortOption)
        ? (rawSort as SpaceSortOption)
        : "popular";

    set({
      search: params.get("search")?.trim() ?? "",
      category,
      city: params.get("city")?.trim() ?? "",
      minCapacity: parsePositiveNumber(params.get("minCapacity")),
      maxPrice: parsePositiveNumber(params.get("maxPrice")),
      minRating: parsePositiveNumber(params.get("minRating")),
      sort,
      page: parsePositiveInt(params.get("page"), 1),
    });
  },

  toQueryParams: (perPage) => {
    const state = get();
    const query: SpaceListQuery = {
      sort: state.sort,
      page: state.page,
    };

    if (state.search.trim()) query.search = state.search.trim();
    if (state.category) query.category = state.category;
    if (state.city.trim()) query.city = state.city.trim();
    if (state.minCapacity !== null) query.minCapacity = state.minCapacity;
    if (state.maxPrice !== null) query.maxPrice = state.maxPrice;
    if (state.minRating !== null) query.minRating = state.minRating;
    if (perPage !== undefined) query.per_page = perPage;

    return query;
  },

  toQueryString: () => {
    const state = get();
    const params = new URLSearchParams();

    if (state.search.trim()) params.set("search", state.search.trim());
    if (state.category) params.set("category", state.category);
    if (state.city.trim()) params.set("city", state.city.trim());
    if (state.minCapacity !== null) {
      params.set("minCapacity", String(state.minCapacity));
    }
    if (state.maxPrice !== null) {
      params.set("maxPrice", String(state.maxPrice));
    }
    if (state.minRating !== null) {
      params.set("minRating", String(state.minRating));
    }
    if (state.sort !== "popular") params.set("sort", state.sort);
    if (state.page > 1) params.set("page", String(state.page));

    return params.toString();
  },
}));
