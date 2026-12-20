export type ApiSuccess<T> = {
  success: true;
  message?: string;
  data: T;
};

export type ApiError = {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
};

export type UserRole = "user" | "operator" | "admin";
export type OperatorVerificationStatus = "pending" | "approved" | "rejected";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
  verificationStatus?: OperatorVerificationStatus;
  createdAt?: string | null;
};

export type CropCategory =
  | "Fruit"
  | "Vegetable"
  | "Rice & Grain"
  | "Fish"
  | "Honey & Dairy"
  | "Spice";

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refund_pending";
export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";
export type PaymentProvider = "sslcommerz" | "stripe";

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
};
