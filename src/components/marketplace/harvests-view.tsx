"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
import { getActiveCrops, getBatches } from "@/lib/api/marketplace";
import { BANGLADESH_DISTRICTS, DEFAULT_PAGE_SIZE, SORT_OPTIONS } from "@/lib/constants";
import type { CropCategory } from "@/types";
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
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.toString();
  const initialSearch = searchParams.get("search") ?? "";
  const filters = useMemo<Filters>(() => {
    const params = new URLSearchParams(currentQuery);
    const district = params.get("district") ?? "";
    const requestedPage = Number(params.get("page"));
    return {
      search: params.get("search") ?? "",
      category: params.get("category") ?? "",
      district: BANGLADESH_DISTRICTS.includes(district as (typeof BANGLADESH_DISTRICTS)[number]) ? district : "",
      sort: isValidSort(params.get("sort")) ? (params.get("sort") as SortValue) : "newest",
      page: Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    };
  }, [currentQuery]);
  const [categories, setCategories] = useState<CropCategory[]>([]);
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [result, setResult] = useState<Paginated<Batch> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    void getActiveCrops()
      .then((crops) => {
        if (active) {
          setCategories(
            Array.from(new Set(crops.map((crop) => crop.category))).sort((a, b) => a.localeCompare(b)),
          );
          setCategoriesLoaded(true);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setCategoryError(
            caught instanceof Error ? caught.message : "Could not load crop categories. Please try again.",
          );
          setCategoriesLoaded(true);
        }
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!categoriesLoaded || categoryError) return;
    const params = new URLSearchParams(currentQuery);
    const requestedCategories = params.getAll("category");
    if (requestedCategories.length === 0) return;

    const activeCategory = requestedCategories.find((category) =>
      categories.includes(category as CropCategory),
    );
    const normalizedValues = activeCategory ? [activeCategory] : [];
    const needsNormalization =
      requestedCategories.length !== normalizedValues.length ||
      requestedCategories.some((category, index) => category !== normalizedValues[index]);

    if (!needsNormalization) return;
    params.delete("category");
    if (activeCategory) params.set("category", activeCategory);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [categories, categoriesLoaded, categoryError, currentQuery, pathname, router]);

  useEffect(() => {
    let active = true;
    void (async () => {
      await Promise.resolve();
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams(currentQuery);
        const data = await getBatches({
          page: filters.page,
          limit: DEFAULT_PAGE_SIZE,
          search: filters.search,
          category: filters.category,
          district: filters.district,
          sort: filters.sort,
        });
        if (!active) return;
        setResult(data);

        const requestedPage = params.get("page");
        if (data.page !== filters.page || (requestedPage !== null && Number(requestedPage) !== data.page)) {
          const pageParams = new URLSearchParams(currentQuery);
          if (data.page === 1) pageParams.delete("page");
          else pageParams.set("page", String(data.page));
          const query = pageParams.toString();
          router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
        }
      } catch (err: unknown) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load harvests. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [currentQuery, filters, pathname, reloadKey, router]);

  const updateQuery = (patch: Partial<Filters>, resetPage = true) => {
    const params = new URLSearchParams(currentQuery);
    for (const [key, value] of Object.entries(patch)) {
      if (value === "" || value === undefined) params.delete(key);
      else params.set(key, String(value));
    }
    if (resetPage && !("page" in patch)) params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const resetFilters = () => {
    router.push(pathname, { scroll: false });
  };

  const activeFilterCount = [filters.search, filters.category, filters.district].filter(Boolean).length;
  const pageNumbers = result
    ? Array.from(new Set([1, result.page - 1, result.page, result.page + 1, result.totalPages]))
      .filter((page) => page >= 1 && page <= result.totalPages)
      .sort((a, b) => a - b)
    : [];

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
                const formData = new FormData(event.currentTarget);
                updateQuery({ search: String(formData.get("search") ?? "").trim() });
              }}
            >
              <div className="relative">
                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  key={filters.search}
                  name="search"
                  defaultValue={initialSearch}
                  placeholder="Search crop or batch name"
                  className="h-10 pl-9"
                  aria-label="Search harvests"
                />
              </div>
              <select
                className={selectClass}
                value={filters.category}
                onChange={(event) => updateQuery({ category: event.target.value })}
                aria-label="Filter by crop category"
              >
                <option value="">All categories</option>
              {filters.category && !categories.some((category) => category === filters.category) ? (
                <option value={filters.category}>{filters.category}</option>
              ) : null}
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <select
                className={selectClass}
                value={filters.district}
                onChange={(event) => updateQuery({ district: event.target.value })}
                aria-label="Filter by district"
              >
                <option value="">All districts</option>
                {BANGLADESH_DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
              <select
                className={selectClass}
                value={filters.sort}
                onChange={(event) => updateQuery({ sort: event.target.value as SortValue })}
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
            {categoryError ? <p role="alert" className="mt-3 text-sm text-destructive">{categoryError}</p> : null}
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
              disabled={result.page <= 1}
              onClick={() => updateQuery({ page: Math.max(1, result.page - 1) }, false)}
            >
              <ChevronLeft data-icon="inline-start" />
              Previous
            </Button>
            <div className="flex items-center gap-1" aria-label="Pagination">
              {pageNumbers.map((page, index) => (
                <span key={page} className="flex items-center gap-1">
                  {index > 0 && page - pageNumbers[index - 1]! > 1 ? <span className="px-1 text-muted-foreground" aria-hidden="true">…</span> : null}
                  <Button
                    variant={page === result.page ? "default" : "outline"}
                    size="sm"
                    aria-current={page === result.page ? "page" : undefined}
                    aria-label={`Page ${page}`}
                    onClick={() => updateQuery({ page }, false)}
                  >
                    {page}
                  </Button>
                </span>
              ))}
            </div>
            <Button
              variant="outline"
              disabled={result.page >= result.totalPages}
              onClick={() => updateQuery({ page: Math.min(result.totalPages, result.page + 1) }, false)}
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
