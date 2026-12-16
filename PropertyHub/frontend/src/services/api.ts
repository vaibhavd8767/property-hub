
import axios from "axios";
import type {
  Property,
  PropertyInput,
} from "../types/property";
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach access token to requests when available

api.interceptors.request.use(
  (config) => {
    let token: string | null = null;

    // Access localStorage only in browser
    if (typeof window !== "undefined") {
      token = window.localStorage?.getItem("access_token") ?? null;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// GET: All properties
export const getProperties = async (): Promise<Property[]> => {
  const response = await api.get("/properties/properties/");

  if (Array.isArray(response.data)) {
    return response.data;
  }

  return response.data.results ?? [];
};

// GET: Single property
export const getPropertyById = async (
  id: number
): Promise<Property> => {
  const response = await api.get(
    `/properties/properties/${id}/`
  );

  return response.data;
};

// POST: Create property
export const createProperty = async (
  data: PropertyInput
): Promise<Property> => {
  const response = await api.post(
    "/properties/properties/",
    data
  );

  return response.data;
};

// PATCH: Update property
export const updateProperty = async (
  id: number,
  data: Partial<PropertyInput>
): Promise<Property> => {
  const response = await api.patch(
    `/properties/properties/${id}/`,
    data
  );

  return response.data;
};

// DELETE: Delete property
export const deleteProperty = async (
  id: number
): Promise<void> => {
  await api.delete(`/properties/properties/${id}/`);
};

export default api;
