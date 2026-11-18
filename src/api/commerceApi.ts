import apiClient from "./apiClient";

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  price: number;
  stockQuantity: number;
  quantity: number;
}

export interface PersonalProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
}

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: "cod" | "vnpay" | "bank_qr";
  paymentStatus: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  shippingAddress: ShippingAddress;
  trackingNumber: string | null;
  createdAt: string;
  items: Array<{
    productId: string;
    name: string;
    unitPrice: number;
    quantity: number;
  }>;
}

const commerceApi = {
  getCart: () => apiClient.get<CartItem[]>("/cart"),
  setCartItem: (productId: string, quantity: number) =>
    apiClient.put<CartItem[]>(`/cart/${productId}`, { quantity }),
  removeCartItem: (productId: string) =>
    apiClient.delete<CartItem[]>(`/cart/${productId}`),
  getOrders: () => apiClient.get<Order[]>("/orders"),
  cancelOrder: (id: string) => apiClient.post<Order>(`/orders/${id}/cancel`),
  createOrder: (data: {
    address: ShippingAddress;
    paymentMethod: "cod" | "vnpay" | "bank_qr";
    voucherCode?: string;
    customerNote?: string;
  }) =>
    apiClient.post<{
      order: Order;
      paymentUrl?: string;
      qrImageUrl?: string;
    }>("/orders", data),
  getCodSettings: () =>
    apiClient.get<{
      enabled: boolean;
      fee: number;
      freeShippingThreshold: number | null;
      maxOrderAmount: number | null;
      allowedProvinces: string[];
    }>("/settings/cod"),
  getAddresses: () => apiClient.get<ShippingAddress[]>("/addresses"),
  saveAddress: (data: ShippingAddress) => apiClient.post("/addresses", data),
  getPersonalProducts: (kind: "favorites" | "saved") =>
    apiClient.get<PersonalProduct[]>(`/personal/${kind}`),
  togglePersonalProduct: (
    kind: "favorites" | "saved",
    productId: string,
  ) => apiClient.put<{ saved: boolean }>(`/personal/${kind}/${productId}`),
  getReviews: (productId: string) =>
    apiClient.get<{
      averageRating: number;
      reviewCount: number;
      reviews: Array<{
        id: string;
        rating: number;
        comment: string;
        createdAt: string;
        customerName: string | null;
      }>;
    }>(`/products/${productId}/reviews`),
  createReview: (productId: string, data: { rating: number; comment: string }) =>
    apiClient.post(`/products/${productId}/reviews`, data),
};

export default commerceApi;
