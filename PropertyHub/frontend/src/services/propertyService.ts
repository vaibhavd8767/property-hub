import type { Property } from "../types/property";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const getProperties = async (): Promise<Property[]> => {
  const response = await fetch(`${API_URL}/api/properties/`);

  if (!response.ok) {
    throw new Error(`Failed to load properties (${response.status})`);
  }

  const data = await response.json();

  // Supports both normal arrays and Django REST Framework pagination.
  return Array.isArray(data) ? data : data.results ?? [];
};