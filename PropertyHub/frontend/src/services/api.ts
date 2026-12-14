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
    // Check whether localStorage is available
    const token =
      typeof globalThis.localStorage !== "undefined"
        ? globalThis.localStorage.getItem("access_token")
        : null;

    // Attach JWT token only when available
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);



export const getProperties = async (): Promise<Property[]> => {

  try {

    // Call the actual properties list endpoint
    const response = await api.get("/properties/properties/");

    // Get response data
    const data = response.data;

    // Display API response in browser console
    console.log("Properties API Response:", data);

    // Check normal array response
    if (Array.isArray(data)) {
      return data;
    }

    // Check paginated response
    if (Array.isArray(data?.results)) {
      return data.results;
    }

    // Handle unexpected response
    throw new Error("Invalid properties API response.");

  } catch (error) {

    console.error("Get Properties Error:", error);

    throw error;

  }
};

export const getPropertyById = async (
  id: number
): Promise<Property> => {
  const response = await api.get<Property>(
    `/properties/properties/${id}/`
  );

  return response.data;
};
export default api;