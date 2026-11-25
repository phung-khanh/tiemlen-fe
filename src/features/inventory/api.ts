import apiClient from "../../api/apiClient";
import { Order, OrderStatus } from "../../api/commerceApi";

export interface StaffDashboard {
  ordersToday: number;
  openOrders: number;
  inTransit: number;
  revenueToday: number;
  lowStock: number;
}

export interface Voucher {
  id: string;
  code: string;
  discountType: "fixed" | "percent";
  discountValue: number;
  minimumSubtotal: number;
  maximumDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
}

export interface CodSettings {
  enabled: boolean;
  fee: number;
  freeShippingThreshold: number | null;
  maxOrderAmount: number | null;
  allowedProvinces: string[];
}

const staffApi = {
  dashboard: () => apiClient.get<StaffDashboard>("/dashboard"),
  orders: () => apiClient.get<Order[]>("/staff/orders"),
  updateOrder: (
    id: string,
    data: Partial<Order> & { deliveryNote?: string; status?: OrderStatus },
  ) =>
    apiClient.patch<Order>(`/staff/orders/${id}`, data),
  vouchers: () => apiClient.get<Voucher[]>("/vouchers"),
  createVoucher: (data: {
    code: string;
    discountType: "fixed" | "percent";
    discountValue: number;
    minimumSubtotal: number;
    maximumDiscount?: number;
    usageLimit?: number;
    expiresAt?: string;
  }) => apiClient.post<Voucher>("/vouchers", data),
  setVoucherActive: (id: string, isActive: boolean) =>
    apiClient.patch(`/vouchers/${id}`, { isActive }),
  codSettings: () => apiClient.get<CodSettings>("/settings/cod"),
  updateCod: (data: CodSettings) => apiClient.patch("/settings/cod", data),
  users: () => apiClient.get<Array<{ id: string; email: string; username: string; role: string; fullName: string | null }>>("/staff/users"),
  setUserRole: (id: string, role: string) =>
    apiClient.patch(`/staff/users/${id}/role`, { role }),
};

export default staffApi;
