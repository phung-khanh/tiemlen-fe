import apiClient from "./apiClient";

const health = {
  checkFullHealth: () => apiClient.get("/health/all"),
};
export default health;
