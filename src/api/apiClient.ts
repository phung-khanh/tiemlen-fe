import { TOKEN_STORAGE_KEY } from "@/src/lib/constants";
import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

apiClient.interceptors.request.use(
  function (config) {
    const token =
      typeof window === "undefined"
        ? null
        : window.localStorage.getItem(TOKEN_STORAGE_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  function (error) {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message;
      if (status === 500) {
        if (typeof window !== "undefined") {
          import("react-hot-toast").then(({ default: toast }) => {
            toast.error(message || "Lỗi máy chủ. Vui lòng thử lại sau.");
          });
        }
      } else if (status === 403) {
        if (typeof window !== "undefined") {
          import("react-hot-toast").then(({ default: toast }) => {
            toast.error("Bạn không có quyền thực hiện hành động này.");
          });
        }
      } else if (status >= 500) {
        if (typeof window !== "undefined") {
          import("react-hot-toast").then(({ default: toast }) => {
            toast.error(
              "Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet.",
            );
          });
        }
      }
    } else if (error.request) {
      if (typeof window !== "undefined") {
        import("react-hot-toast").then(({ default: toast }) => {
          toast.error("Lỗi kết nối mạng. Vui lòng kiểm tra kết nối internet.");
        });
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
