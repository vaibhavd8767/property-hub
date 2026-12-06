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

// Get all properties
export const getProperties = async (): Promise<Property[]> => {

    const response = await api.get("/properties/");

    // Supports both normal DRF arrays and paginated responses
    const data = response.data;

    return Array.isArray(data) ? data : data.results;
};

export default api;