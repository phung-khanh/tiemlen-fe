import {
  Category,
  InventorySummary,
  InventoryMovement,
  Product,
  ProductInput,
  ProductListResponse,
} from "./types";
import apiClient from "../../api/apiClient";

const productApi = {
  createProduct: (data: ProductInput) =>
    apiClient.post<Product>("/products", data),
  getProductById: (productId: string) =>
    apiClient.get<Product>(`/products/${productId}`),
  updateProduct: (productId: string, data: Partial<ProductInput>) =>
    apiClient.put<Product>(`/products/${productId}`, data),
  deleteProduct: (productId: string) =>
    apiClient.delete(`/products/${productId}`),
  listProducts: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) => apiClient.get<ProductListResponse>("/products", { params }),
  listLowStock: (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }) =>
    apiClient.get<ProductListResponse>("/products/inventory/low-stock", {
      params,
    }),
  getInventorySummary: () =>
    apiClient.get<InventorySummary>("/products/inventory/summary"),
  adjustInventory: (
    productId: string,
    data: { delta: number; reason: string },
  ) => apiClient.patch<Product>(`/products/${productId}/inventory`, data),
  getInventoryMovements: (productId: string, limit = 100) =>
    apiClient.get<InventoryMovement[]>(`/products/${productId}/inventory`, {
      params: { limit },
    }),
  listCategories: () => apiClient.get<Category[]>("/categories"),
};

export default productApi;
