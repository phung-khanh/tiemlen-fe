export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  categoryId: string | null;
  category: string | null;
  price: number;
  image: string;
  stockQuantity: number;
  reorderThreshold: number;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  sku: string;
  description: string;
  category: string;
  price: number;
  image: string;
  stockQuantity?: number;
  reorderThreshold: number;
  isBestSeller?: boolean;
}

export interface ProductListResponse {
  data: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface InventorySummary {
  productCount: number;
  stockUnits: number;
  lowStockCount: number;
  inventoryValue: number;
}

export interface InventoryMovement {
  id: string;
  quantityDelta: number;
  stockAfter: number;
  reason: string;
  createdAt: string;
  changedBy: string | null;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
}
