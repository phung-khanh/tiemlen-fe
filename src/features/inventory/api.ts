import apiClient from "../../api/apiClient";
import { Order } from "../../api/commerceApi";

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
  usageLimit: number | null;
  usedCount: number;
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
  updateOrder: (id: string, data: Partial<Order> & { deliveryNote?: string }) =>
    apiClient.patch<Order>(`/staff/orders/${id}`, data),
  vouchers: () => apiClient.get<Voucher[]>("/vouchers"),
  createVoucher: (data: {
    code: string;
    discountType: "fixed" | "percent";
    discountValue: number;
    minimumSubtotal: number;
    usageLimit?: number;
  }) => apiClient.post("/vouchers", data),
  setVoucherActive: (id: string, isActive: boolean) =>
    apiClient.patch(`/vouchers/${id}`, { isActive }),
  codSettings: () => apiClient.get<CodSettings>("/settings/cod"),
  updateCod: (data: CodSettings) => apiClient.patch("/settings/cod", data),
  users: () => apiClient.get<Array<{ id: string; email: string; username: string; role: string; fullName: string | null }>>("/staff/users"),
  setUserRole: (id: string, role: string) =>
    apiClient.patch(`/staff/users/${id}/role`, { role }),
};

export default staffApi;
