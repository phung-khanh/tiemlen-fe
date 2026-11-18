import apiClient from "./apiClient";

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: "user" | "store_manager" | "admin";
    avatar?: string;
    fullName?: string | null;
    phone?: string | null;
  };
}

const authApi = {
  signInWithGoogle: (credential: string) =>
    apiClient.post<AuthResponse>("/auth/google", { credential }),
  getMe: () => apiClient.get<AuthResponse["user"]>("/auth/me"),
  updateMe: (data: { fullName: string; phone: string }) =>
    apiClient.patch<AuthResponse["user"]>("/auth/me", data),
};

export default authApi;
