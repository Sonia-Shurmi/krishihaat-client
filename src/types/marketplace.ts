import type { BatchStatus, CropCategory } from "@/types";

export type Crop = {
  _id: string;
  name: string;
  category: CropCategory;
  image?: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
};

export type Batch = {
  _id: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt?: string;
  updatedAt?: string;
};

export type BatchQuery = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  district?: string;
  availableOnly?: boolean;
  sort?: "newest" | "price-asc" | "price-desc" | "harvest-soonest";
};
