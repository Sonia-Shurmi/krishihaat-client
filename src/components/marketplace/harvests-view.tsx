"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { HarvestCard } from "@/components/marketplace/harvest-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { getBatches } from "@/lib/api/marketplace";
import { BANGLADESH_DISTRICTS, CROP_CATEGORIES, DEFAULT_PAGE_SIZE, SORT_OPTIONS } from "@/lib/constants";
import type { BatchQuery } from "@/types/marketplace";
import type { Paginated } from "@/types";
import type { Batch } from "@/types/marketplace";

type SortValue = NonNullable<BatchQuery["sort"]>;
type Filters = {
  search: string;
  category: string;
  district: string;
  sort: SortValue;
  page: number;
};

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";

const isValidSort = (value: string | null): value is SortValue =>
  SORT_OPTIONS.some((option) => option.value === value);

export function HarvestsView() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "";
  const initialDistrict = searchParams.get("district") ?? "";
  const initialSearch = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [filters, setFilters] = useState<Filters>({
    search: initialSearch,
    category: CROP_CATEGORIES.includes(initialCategory as (typeof CROP_CATEGORIES)[number]) ? initialCategory : "",
    district: BANGLADESH_DISTRICTS.includes(initialDistrict as (typeof BANGLADESH_DISTRICTS)[number]) ? initialDistrict : "",
    sort: isValidSort(searchParams.get("sort")) ? (searchParams.get("sort") as SortValue) : "newest",
    page: 1,
  });
  const [result, setResult] = useState<Paginated<Batch> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    void (async () => {
      await Promise.resolve();
      setLoading(true);
      setError(null);

      try {
        const data = await getBatches({
          page: filters.page,
          limit: DEFAULT_PAGE_SIZE,
          search: filters.search,
          category: filters.category,
          district: filters.district,
          sort: filters.sort,
        });
        if (active) setResult(data);
      } catch (err: unknown) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load harvests. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [filters, reloadKey]);

  const patchFilters = (patch: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }));
  };

  const resetFilters = () => {
    setSearchInput("");
    setFilters({ search: "", category: "", district: "", sort: "newest", page: 1 });
    setReloadKey((key) => key + 1);
  };

  const activeFilterCount = [filters.search, filters.category, filters.district].filter(Boolean).length;

  return (
    <main>
      <PageHeader
        eyebrow="Public marketplace"
        title="Explore open harvests"
        description="Search live farm batches from across Bangladesh. Filter by crop family and district, then compare price, stock, and harvest date."
      />

      <Container className="py-8 sm:py-10">
        <Card className="gap-0 border-border/70 bg-card/85 shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <SlidersHorizontal className="size-4 text-primary" />
              Refine harvests
              {activeFilterCount > 0 ? (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">{activeFilterCount} active</span>
              ) : null}
            </div>

            <form
              className="mt-4 grid gap-3 md:grid-cols-[1.6fr_1fr_1fr_1fr_auto]"
              onSubmit={(event) => {
                event.preventDefault();
                patchFilters({ search: searchInput.trim() });
              }}
            >
              <div className="relative">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search crop or batch name"
                  className="h-10 pl-9"
                  aria-label="Search harvests"
                />
              </div>
              <select
                className={selectClass}
                value={filters.category}
                onChange={(event) => patchFilters({ category: event.target.value })}
                aria-label="Filter by crop category"
              >
                <option value="">All categories</option>
                {CROP_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <select
                className={selectClass}
                value={filters.district}
                onChange={(event) => patchFilters({ district: event.target.value })}
                aria-label="Filter by district"
              >
                <option value="">All districts</option>
                {BANGLADESH_DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
              <select
                className={selectClass}
                value={filters.sort}
                onChange={(event) => patchFilters({ sort: event.target.value as SortValue })}
                aria-label="Sort harvests"
              >
                {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
              <div className="flex gap-2">
                <Button type="submit" className="h-10">Search</Button>
                <Button type="button" variant="outline" className="h-10" onClick={resetFilters} aria-label="Reset filters">
                  <RotateCcw data-icon="inline-start" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading harvests..." : error ? "Unable to load results" : `${result?.total ?? 0} harvest${result?.total === 1 ? "" : "s"} found`}
          </p>
          {result && !loading && !error ? (
            <p className="text-xs text-muted-foreground">Page {result.page} of {result.totalPages}</p>
          ) : null}
        </div>

        <div className="mt-4">
          {loading ? (
            <LoadingState label="Loading harvest batches..." />
          ) : error ? (
            <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
          ) : !result || result.items.length === 0 ? (
            <EmptyState
              title="No harvests match these filters"
              description="Try a different crop, district, or search term. New batches are added by operators regularly."
              action={<Button variant="outline" onClick={resetFilters}>Clear filters</Button>}
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.items.map((batch) => <HarvestCard key={batch._id} batch={batch} />)}
            </div>
          )}
        </div>

        {result && result.totalPages > 1 && !loading && !error ? (
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              disabled={filters.page <= 1}
              onClick={() => setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
            >
              <ChevronLeft data-icon="inline-start" />
              Previous
            </Button>
            <span className="min-w-20 text-center text-sm text-muted-foreground">
              {filters.page} / {result.totalPages}
            </span>
            <Button
              variant="outline"
              disabled={filters.page >= result.totalPages}
              onClick={() => setFilters((prev) => ({ ...prev, page: Math.min(result.totalPages, prev.page + 1) }))}
            >
              Next
              <ChevronRight data-icon="inline-end" />
            </Button>
          </div>
        ) : null}
      </Container>
    </main>
  );
}
