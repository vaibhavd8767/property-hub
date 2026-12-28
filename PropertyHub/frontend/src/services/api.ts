
import axios from "axios";
import type {
  Property,
  PropertyInput,
} from "../types/property";

// Connect the frontend to the Django REST API.
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the JWT access token to API requests.
api.interceptors.request.use(
  (config) => {
    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("access_token")
        : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// GET: Fetch all properties.
// Backend URL: /api/properties/
export const getProperties = async (): Promise<Property[]> => {
  const response = await api.get("/properties/");

  if (Array.isArray(response.data)) {
    return response.data;
  }

  return response.data.results ?? [];
};

// GET: Fetch one property.
// Backend URL: /api/properties/:id/
export const getPropertyById = async (
  id: number
): Promise<Property> => {
  const response = await api.get(`/properties/${id}/`);
  return response.data;
};

// POST: Create a property.
// Backend assigns the logged-in user as owner.
export const createProperty = async (
  data: PropertyInput
): Promise<Property> => {
  const response = await api.post("/properties/", data);
  return response.data;
};

// PATCH: Update a property.
export const updateProperty = async (
  id: number,
  data: Partial<PropertyInput>
): Promise<Property> => {
  const response = await api.patch(
    `/properties/${id}/`,
    data
  );

  return response.data;
};

// DELETE: Delete a property.
export const deleteProperty = async (
  id: number
): Promise<void> => {
  await api.delete(`/properties/${id}/`);
};

export default api;
