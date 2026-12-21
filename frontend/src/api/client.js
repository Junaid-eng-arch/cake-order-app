import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const SHOP_NAME = import.meta.env.VITE_SHOP_NAME || "Crumb & Bloom";
export const SHOP_TAGLINE =
  import.meta.env.VITE_SHOP_TAGLINE || "Handcrafted cakes baked fresh to order";
export const SHOP_WHATSAPP = (
  import.meta.env.VITE_WHATSAPP_NUMBER || "919876543210"
).replace(/\D/g, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("cake_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.includes("/auth/login");
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem("cake_admin_token");
      localStorage.removeItem("cake_admin_user");
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
  error?.response?.data?.message || error?.message || fallback;

export default api;
