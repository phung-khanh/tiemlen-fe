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
  register: (data: { email: string; password: string; fullName: string }) =>
    apiClient.post<{ message: string }>("/auth/register", data),
  resendRegistrationOtp: (email: string) =>
    apiClient.post<{ message: string }>("/auth/register/resend-otp", { email }),
  verifyRegistration: (data: { email: string; otp: string }) =>
    apiClient.post<AuthResponse>("/auth/register/verify-otp", data),
  signInWithEmail: (data: { email: string; password: string }) =>
    apiClient.post<AuthResponse>("/auth/login", data),
  requestPasswordReset: (email: string) =>
    apiClient.post<{ message: string }>("/auth/password/forgot", { email }),
  verifyPasswordResetOtp: (data: { email: string; otp: string }) =>
    apiClient.post<{ resetToken: string }>("/auth/password/verify-otp", data),
  resetPassword: (data: { resetToken: string; password: string }) =>
    apiClient.post<{ message: string }>("/auth/password/reset", data),
  signInWithGoogle: (credential: string) =>
    apiClient.post<AuthResponse>("/auth/google", { credential }),
  getMe: () => apiClient.get<AuthResponse["user"]>("/auth/me"),
  updateMe: (data: { fullName: string; phone: string }) =>
    apiClient.patch<AuthResponse["user"]>("/auth/me", data),
};

export default authApi;
