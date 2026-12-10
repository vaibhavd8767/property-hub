import axios from "axios";
import type { Property } from "../types/property";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const getProperties = async (): Promise<Property[]> => {
  const response = await api.get("/properties/");
  const data = response.data;

  return Array.isArray(data) ? data : data.results;
};

export default api;