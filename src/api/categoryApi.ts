import apiClient from "./apiClient";
import { Category } from "../features/products/types";

export interface CategoryPayload {
  name: string;
  description?: string;
}

const categoryApi = {
  listCategories: () => apiClient.get<Category[]>("/categories"),
  createCategory: (data: CategoryPayload) =>
    apiClient.post("/categories", data),
  updateCategory: (id: string, data: Partial<CategoryPayload>) =>
    apiClient.patch(`/categories/${id}`, data),
  deleteCategory: (id: string) => apiClient.delete(`/categories/${id}`),
};

export default categoryApi;
