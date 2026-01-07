import { apiClient } from "./client";
import { setToken } from "./auth";

// Types (will be replaced with generated types later)
export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
}

export interface Bouquet {
  id: string;
  name: string;
  basePrice: number;
  [key: string]: unknown;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  [key: string]: unknown;
}

export interface ClientCard {
  id: string;
  type: string;
  bonusBalance: number;
  discountPercent: number;
  freeDelivery: boolean;
  [key: string]: unknown;
}

export interface Order {
  id: string;
  [key: string]: unknown;
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  [key: string]: unknown;
}

export interface Flower {
  id: string;
  name?: string;
  nameEn?: string;
  nameUk?: string;
  price: number;
  quantity: number;
  available: boolean;
  [key: string]: unknown;
}

export interface DeliveryOption {
  id: string;
  deliveryType: string;
  type?: string;
  name?: string;
  nameEn?: string;
  nameUk?: string;
  price: number;
  [key: string]: unknown;
}

export interface PackagingOption {
  id: string;
  name?: string;
  nameEn?: string;
  nameUk?: string;
  price: number;
  [key: string]: unknown;
}

export interface CreateOrderData {
  items: Array<{
    bouquetId?: string;
    flowerId?: string;
    quantity: number;
    additions?: Array<{
      flowerId: string;
      quantity: number;
    }>;
  }>;
  deliveryOptionId: string;
  packagingOptionId?: string;
  deliveryAddress?: string;
  bonusToUse?: number;
  comment?: string;
  occasion?: string;
}

export interface OrderBreakdown {
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  packagingPrice: number;
  bonusUsed: number;
  bonusEarned: number;
  total: number;
}

export interface CreatedOrder {
  id: string;
  breakdown: OrderBreakdown;
  [key: string]: unknown;
}

// Auth API
export const authRegister = async (
  data: RegisterData
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>("/auth/register", data);
  if (response.accessToken) {
    setToken(response.accessToken);
  }
  return response;
};

export const authLogin = async (data: LoginData): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>("/auth/login", data);
  if (response.accessToken) {
    setToken(response.accessToken);
  }
  return response;
};

// Bouquets API
export interface BouquetFilters {
  includeInactive?: boolean;
  search?: string;
  occasion?: "WEDDING" | "BIRTHDAY" | "VALENTINES" | "FUNERAL" | "OTHER";
  isActive?: boolean;
  isCustomizable?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

export const getBouquets = async (
  includeInactive = false,
  filters?: Omit<BouquetFilters, "includeInactive">
): Promise<Bouquet[]> => {
  const params = new URLSearchParams();
  // Removed includeInactive parameter - use isActive filter instead
  if (filters?.search) params.append("search", filters.search);
  if (filters?.occasion) params.append("occasion", filters.occasion);
  if (filters?.isActive !== undefined)
    params.append("isActive", String(filters.isActive));
  if (filters?.isCustomizable !== undefined)
    params.append("isCustomizable", String(filters.isCustomizable));
  if (filters?.minPrice !== undefined)
    params.append("minPrice", String(filters.minPrice));
  if (filters?.maxPrice !== undefined)
    params.append("maxPrice", String(filters.maxPrice));

  const queryString = params.toString();
  return apiClient.get<Bouquet[]>(
    `/bouquets${queryString ? `?${queryString}` : ""}`
  );
};

export const getBouquet = async (id: string): Promise<Bouquet> => {
  return apiClient.get<Bouquet>(`/bouquets/${id}`);
};

// User API
export const getMe = async (): Promise<User> => {
  return apiClient.get<User>("/users/me");
};

export interface UpdateMyProfileData {
  email?: string;
  fullName?: string;
  phone?: string;
  password?: string;
}

export const updateMyProfile = async (
  data: UpdateMyProfileData
): Promise<User> => {
  return apiClient.patch<User>("/users/me", data);
};

// Client Card API
export const getMyCard = async (): Promise<ClientCard> => {
  return apiClient.get<ClientCard>("/client-card/me");
};

// Orders API
export const getMyOrders = async (): Promise<Order[]> => {
  return apiClient.get<Order[]>("/orders/me");
};

// Notifications API
export const getMyNotifications = async (): Promise<Notification[]> => {
  return apiClient.get<Notification[]>("/notifications/me");
};

export const markNotificationRead = async (
  id: string
): Promise<Notification> => {
  return apiClient.patch<Notification>(`/notifications/${id}/read`);
};

export const markAllNotificationsRead = async (): Promise<{
  count: number;
}> => {
  return apiClient.post<{ count: number }>("/notifications/mark-all-read");
};

// Flowers API
export interface FlowerFilters {
  includeInactive?: boolean;
  search?: string;
  isActive?: boolean;
  available?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minQuantity?: number;
  maxQuantity?: number;
}

export const getFlowers = async (
  includeInactive = false,
  filters?: Omit<FlowerFilters, "includeInactive">
): Promise<Flower[]> => {
  const params = new URLSearchParams();
  // Removed includeInactive parameter - use isActive filter instead
  if (filters?.search) params.append("search", filters.search);
  if (filters?.isActive !== undefined)
    params.append("isActive", String(filters.isActive));
  if (filters?.available !== undefined)
    params.append("available", String(filters.available));
  if (filters?.minPrice !== undefined)
    params.append("minPrice", String(filters.minPrice));
  if (filters?.maxPrice !== undefined)
    params.append("maxPrice", String(filters.maxPrice));
  if (filters?.minQuantity !== undefined)
    params.append("minQuantity", String(filters.minQuantity));
  if (filters?.maxQuantity !== undefined)
    params.append("maxQuantity", String(filters.maxQuantity));

  const queryString = params.toString();
  return apiClient.get<Flower[]>(
    `/flowers${queryString ? `?${queryString}` : ""}`
  );
};

export const getFlower = async (id: string): Promise<Flower> => {
  return apiClient.get<Flower>(`/flowers/${id}`);
};

// Admin API - Users
export interface UserFilters {
  search?: string;
  role?: "CLIENT" | "ADMIN";
}

export const getAllUsers = async (filters?: UserFilters): Promise<User[]> => {
  const params = new URLSearchParams();
  if (filters?.search) params.append("search", filters.search);
  if (filters?.role) params.append("role", filters.role);

  const queryString = params.toString();
  return apiClient.get<User[]>(`/users${queryString ? `?${queryString}` : ""}`);
};

export const getUserById = async (id: string): Promise<User> => {
  return apiClient.get<User>(`/users/${id}`);
};

// Admin API - Orders
export const getAllOrders = async (): Promise<Order[]> => {
  return apiClient.get<Order[]>("/orders");
};

// Admin API - Client Cards
export const getAllClientCards = async (): Promise<ClientCard[]> => {
  return apiClient.get<ClientCard[]>("/client-card");
};

// Delivery Options API
export const getDeliveryOptions = async (): Promise<DeliveryOption[]> => {
  return apiClient.get<DeliveryOption[]>("/delivery-options");
};

// Packaging Options API
export const getPackagingOptions = async (): Promise<PackagingOption[]> => {
  return apiClient.get<PackagingOption[]>("/packaging-options");
};

// Create Order API
export const createOrder = async (
  data: CreateOrderData
): Promise<CreatedOrder> => {
  return apiClient.post<CreatedOrder>("/orders", data);
};

// ============ ADMIN API ============

// Admin - Update User
export interface UpdateUserData {
  email?: string;
  fullName?: string;
  phone?: string;
  role?: "CLIENT" | "ADMIN";
}

export const updateUser = async (
  id: string,
  data: UpdateUserData
): Promise<User> => {
  return apiClient.patch<User>(`/users/${id}`, data);
};

export const deleteUser = async (id: string): Promise<void> => {
  return apiClient.delete(`/users/${id}`);
};

// Admin - Bouquets CRUD
export interface CreateBouquetData {
  name: string;
  description?: string;
  imageUrl?: string;
  basePrice: number;
  isCustomizable?: boolean;
  occasion?: "WEDDING" | "BIRTHDAY" | "VALENTINES" | "FUNERAL" | "OTHER";
  isActive?: boolean;
}

export interface UpdateBouquetData {
  name?: string;
  description?: string;
  imageUrl?: string;
  basePrice?: number;
  isCustomizable?: boolean;
  occasion?: "WEDDING" | "BIRTHDAY" | "VALENTINES" | "FUNERAL" | "OTHER";
  isActive?: boolean;
}

export const createBouquet = async (
  data: CreateBouquetData
): Promise<Bouquet> => {
  return apiClient.post<Bouquet>("/bouquets", data);
};

export const updateBouquet = async (
  id: string,
  data: UpdateBouquetData
): Promise<Bouquet> => {
  return apiClient.patch<Bouquet>(`/bouquets/${id}`, data);
};

export const deleteBouquet = async (id: string): Promise<void> => {
  return apiClient.delete(`/bouquets/${id}`);
};

// Bouquet Items (Flowers) Management
export interface AddFlowerToBouquetData {
  flowerId: string;
  quantity: number;
}

export const addFlowerToBouquet = async (
  bouquetId: string,
  data: AddFlowerToBouquetData
): Promise<Bouquet> => {
  return apiClient.post<Bouquet>(`/bouquets/${bouquetId}/items`, data);
};

export const removeFlowerFromBouquet = async (
  bouquetId: string,
  itemId: string
): Promise<Bouquet> => {
  return apiClient.delete<Bouquet>(`/bouquets/${bouquetId}/items/${itemId}`);
};

// Admin - Flowers CRUD
export interface CreateFlowerData {
  nameEn: string;
  nameUk: string;
  price: number;
  quantity: number;
  available?: boolean;
}

export interface UpdateFlowerData {
  nameEn?: string;
  nameUk?: string;
  price?: number;
  quantity?: number;
  available?: boolean;
}

export const createFlower = async (data: CreateFlowerData): Promise<Flower> => {
  return apiClient.post<Flower>("/flowers", data);
};

export const updateFlower = async (
  id: string,
  data: UpdateFlowerData
): Promise<Flower> => {
  return apiClient.patch<Flower>(`/flowers/${id}`, data);
};

export const deleteFlower = async (id: string): Promise<void> => {
  return apiClient.delete(`/flowers/${id}`);
};

// Admin - Orders
export interface UpdateOrderData {
  status?:
    | "CREATED"
    | "CONFIRMED"
    | "IN_PROGRESS"
    | "READY"
    | "DELIVERING"
    | "COMPLETED"
    | "CANCELED";
}

export const getOrderById = async (id: string): Promise<Order> => {
  return apiClient.get<Order>(`/orders/${id}`);
};

export const updateOrder = async (
  id: string,
  data: UpdateOrderData
): Promise<Order> => {
  return apiClient.patch<Order>(`/orders/${id}`, data);
};

// Admin - Client Cards
export interface UpdateClientCardData {
  type?: "BRONZE" | "SILVER" | "GOLD";
  discountPercent?: number;
  freeDelivery?: boolean;
}

export const updateClientCard = async (
  id: string,
  data: UpdateClientCardData
): Promise<ClientCard> => {
  return apiClient.patch<ClientCard>(`/client-card/${id}`, data);
};

export interface AddBonusData {
  amount: number;
}

export const addBonusToCard = async (
  id: string,
  data: AddBonusData
): Promise<ClientCard> => {
  return apiClient.post<ClientCard>(`/client-card/${id}/add-bonus`, data);
};

export const useBonusFromCard = async (
  id: string,
  data: AddBonusData
): Promise<ClientCard> => {
  return apiClient.post<ClientCard>(`/client-card/${id}/use-bonus`, data);
};
