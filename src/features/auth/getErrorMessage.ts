import axios from "axios";

export const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || "Không thể kết nối máy chủ.";
  }
  return error instanceof Error ? error.message : "Đã xảy ra lỗi.";
};
