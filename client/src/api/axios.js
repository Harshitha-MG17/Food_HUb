import axios from "axios";
import store from "../redux/store";
import { logout } from "../redux/Slice/authSlice";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Request interceptor: attach JWT token if present
api.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth?.token || localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      store.dispatch(logout());
      const currentPath = window.location.pathname;
      if (!currentPath.includes("/login")) {
        // Redirect according to current portal
        if (currentPath.startsWith("/owner")) {
          window.location.href = "/owner/login";
        } else if (currentPath.startsWith("/admin")) {
          window.location.href = "/admin/login";
        } else {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
