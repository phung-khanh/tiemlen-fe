// /api/index.ts
import authApi from "./authApi";
import categoryApi from "./categoryApi";
import healthApi from "./healthApi";
import productApi from "../features/products/api";

const api = {
  auth: authApi,
  health: healthApi,
  category: categoryApi,
  product: productApi,
};

export default api;
