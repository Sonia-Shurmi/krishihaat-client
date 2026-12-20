import { api } from "@/lib/api/client";
import type { Batch, BatchQuery, Crop } from "@/types/marketplace";
import type { Paginated } from "@/types";

export { ApiRequestError } from "@/lib/api/client";

export function getActiveCrops(): Promise<Crop[]> {
  return api.get<Crop[]>("/api/crops/active");
}

export function getBatches(query: BatchQuery = {}): Promise<Paginated<Batch>> {
  const params = new URLSearchParams();
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category) params.set("category", query.category);
  if (query.district) params.set("district", query.district);
  if (query.availableOnly) params.set("availableOnly", "true");
  if (query.sort) params.set("sort", query.sort);

  const suffix = params.toString();
  return api.get<Paginated<Batch>>(`/api/batches${suffix ? `?${suffix}` : ""}`);
}

export function getBatchById(id: string): Promise<Batch> {
  return api.get<Batch>(`/api/batches/${encodeURIComponent(id)}`);
}
