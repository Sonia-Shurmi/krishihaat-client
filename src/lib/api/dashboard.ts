import { protectedApi } from "@/lib/api/protected-client";
import type {
  AuthUser,
  BatchStatus,
  CropCategory,
  OrderStatus,
  OperatorVerificationStatus,
  Paginated,
  PaymentProvider,
  PaymentRecordStatus,
  PaymentStatus,
} from "@/types";
import type { Batch, Crop } from "@/types/marketplace";

export type Order = {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  createdAt: string;
};

export type PaymentRecord = {
  _id: string;
  orderId: string;
  batchId: string;
  provider: PaymentProvider;
  tranId: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  demoOnly?: boolean;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
};

export type BuyerOverview = {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
};

export type OperatorOverview = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  isVerified: boolean;
};

export type AdminOverview = {
  totalUsers: number;
  totalOperators: number;
  pendingOperatorVerifications: number;
  totalBatches: number;
  totalRevenue: number;
  validTransactions: number;
  charts: {
    batchesByStatus: { status: BatchStatus; count: number }[];
    batchesByCategory: { category: CropCategory; count: number }[];
  };
};

export type PaymentInitiation = {
  provider: PaymentProvider;
  orderId: string;
  tranId: string;
  gatewayUrl: string;
  sessionId?: string;
};

export type BatchOrders = {
  batch: Batch;
  orders: Order[];
  summary: {
    totalOrders: number;
    totalKgSold: number;
    kgLeft: number;
    revenue: number;
  };
};

export type AssistantMessage = { role: "user" | "assistant"; content: string };

export const getBuyerOverview = () =>
  protectedApi.get<BuyerOverview>("/api/users/dashboard/buyer");

export const getOperatorOverview = () =>
  protectedApi.get<OperatorOverview>("/api/users/dashboard/operator");

export const getAdminOverview = () =>
  protectedApi.get<AdminOverview>("/api/users/admin/overview");

export const getMyOrders = () => protectedApi.get<Order[]>("/api/orders/my");
export const getMyPayments = () => protectedApi.get<PaymentRecord[]>("/api/payments/my");
export const getMyBatches = () => protectedApi.get<Batch[]>("/api/batches/mine");
export const getBatchOrders = (id: string) =>
  protectedApi.get<BatchOrders>(`/api/batches/${encodeURIComponent(id)}/orders`);
export const getAdminBatches = (status?: string) =>
  protectedApi.get<Batch[]>(`/api/batches/admin/all${status ? `?status=${encodeURIComponent(status)}` : ""}`);
export const getAdminUsers = (role?: string) =>
  protectedApi.get<AuthUser[]>(`/api/users${role ? `?role=${encodeURIComponent(role)}` : ""}`);
export const getAdminCrops = () => protectedApi.get<Crop[]>("/api/crops");
export const getAdminPayments = (status?: string) =>
  protectedApi.get<PaymentRecord[]>(`/api/payments/admin${status ? `?status=${encodeURIComponent(status)}` : ""}`);
export const getMyProfile = () => protectedApi.get<AuthUser>("/api/users/me");

export const createOrder = (input: {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
}) => protectedApi.post<Order>("/api/orders", input);

export const initiatePayment = (orderId: string, provider: PaymentProvider = "sslcommerz") =>
  protectedApi.post<PaymentInitiation>("/api/payments/initiate", { orderId, provider });

export const getOrderPaymentResult = (orderId: string) =>
  protectedApi.get<{ order: Order; payment: PaymentRecord | null }>(
    `/api/orders/${encodeURIComponent(orderId)}/payment-result`,
  );

export const updateProfile = (input: Partial<Pick<AuthUser, "name" | "phone" | "district" | "address" | "farmName" | "image">>) =>
  protectedApi.patch<AuthUser>("/api/users/me", input);

export const createBatch = (input: Partial<Batch>) =>
  protectedApi.post<Batch>("/api/batches", input);

export const updateBatch = (id: string, input: Partial<Batch>) =>
  protectedApi.patch<Batch>(`/api/batches/${encodeURIComponent(id)}`, input);

export const updateBatchStatus = (id: string, status: BatchStatus) =>
  protectedApi.patch<Batch>(`/api/batches/${encodeURIComponent(id)}/status`, { status });

export const deleteBatch = (id: string) =>
  protectedApi.delete<Batch>(`/api/batches/${encodeURIComponent(id)}`);

export const setOperatorVerification = (id: string, status: OperatorVerificationStatus) =>
  protectedApi.patch<AuthUser>(`/api/users/${encodeURIComponent(id)}/verification`, { status });

export const createCrop = (input: Pick<Crop, "name" | "category" | "season" | "description"> & Partial<Pick<Crop, "image" | "isActive">>) =>
  protectedApi.post<Crop>("/api/crops", input);

export const updateCrop = (id: string, input: Partial<Crop>) =>
  protectedApi.patch<Crop>(`/api/crops/${encodeURIComponent(id)}`, input);

export const deleteCrop = (id: string) =>
  protectedApi.delete<Crop>(`/api/crops/${encodeURIComponent(id)}`);

export const askHarvestAssistant = (message: string, history: AssistantMessage[]) =>
  protectedApi.post<{ reply: string; context: { cropsCount: number; openBatchesCount: number } }>(
    "/api/ai/harvest-assistant",
    { message, history },
  );

export type { Paginated };

export const uploadImage = async (file: File) => {
  const imageDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read the selected image file."));
    reader.readAsDataURL(file);
  });
  return protectedApi.post<{ url: string; displayUrl: string }>("/api/uploads/image", { imageDataUrl });
};
