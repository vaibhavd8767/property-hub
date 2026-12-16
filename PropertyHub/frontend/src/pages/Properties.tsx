
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import "./Properties.css";

import PropertyCard from "../components/PropertyCard";

import PropertyFilters, {
  type FilterValues,
} from "../components/PropertyFilters";

import {
  getProperties,
  deleteProperty,
} from "../services/api";

import type { Property } from "../types/property";

// Initial filter values
const initialFilters: FilterValues = {
  search: "",
  propertyType: "",
  city: "",
  minPrice: "",
  maxPrice: "",
  sortBy: "newest",
};

function Properties() {
  // States
  const [properties, setProperties] = useState<Property[]>([]);

  const [filters, setFilters] =
    useState<FilterValues>(initialFilters);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState<number | null>(
    null
  );

  // Fetch properties from Django API
  const fetchProperties = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProperties();

      setProperties(Array.isArray(data) ? data : []);

    } catch (err) {
      console.error("Property loading error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load properties. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Load properties when component mounts
  
// Load properties when component mounts
useEffect(() => {
  let isMounted = true;

  const loadInitialProperties = async () => {
    try {
      const data = await getProperties();

      if (isMounted) {
        setProperties(
          Array.isArray(data) ? data : []
        );
      }
    } catch (err) {
      console.error("Property loading error:", err);

      if (isMounted) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load properties. Please try again."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  void loadInitialProperties();

  return () => {
    isMounted = false;
  };
}, []);

  // Get unique cities
  const cities = useMemo(() => {
    return Array.from(
      new Set(
        properties
          .map((property) => property.city?.trim())
          .filter(
            (city): city is string => Boolean(city)
          )
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [properties]);

  // Handle filter changes
  const handleFilterChange = (
    name: keyof FilterValues,
    value: string
  ) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({ ...initialFilters });
  };

  // Delete property
  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteProperty(id);

      // Remove deleted property from UI
      setProperties((previous) =>
        previous.filter((property) => property.id !== id)
      );

      alert("Property deleted successfully!");

    } catch (err) {
      console.error("Delete property error:", err);

      alert(
        "Unable to delete property. Please try again."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // Filter and sort properties
  const filteredProperties = useMemo(() => {
    let result = [...properties];

    // Search by title, city, type and description
    if (filters.search.trim()) {
      const searchText = filters.search.trim().toLowerCase();

      result = result.filter((property) => {
        const searchableFields = [
          property.title,
          property.city,
          property.property_type,
          property.description,
        ];

        return searchableFields.some((field) =>
          String(field ?? "")
            .toLowerCase()
            .includes(searchText)
        );
      });
    }

    // Property type filter
    if (filters.propertyType) {
      result = result.filter(
        (property) =>
          property.property_type === filters.propertyType
      );
    }

    // City filter
    if (filters.city) {
      result = result.filter(
        (property) =>
          property.city?.toLowerCase() ===
          filters.city.toLowerCase()
      );
    }

    // Minimum price filter
    if (filters.minPrice !== "") {
      const minPrice = Number(filters.minPrice);

      result = result.filter(
        (property) => Number(property.price) >= minPrice
      );
    }

    // Maximum price filter
    if (filters.maxPrice !== "") {
      const maxPrice = Number(filters.maxPrice);

      result = result.filter(
        (property) => Number(property.price) <= maxPrice
      );
    }

    // Sorting
    switch (filters.sortBy) {
      case "price_low":
        result.sort(
          (a, b) => Number(a.price) - Number(b.price)
        );
        break;

      case "price_high":
        result.sort(
          (a, b) => Number(b.price) - Number(a.price)
        );
        break;

      case "newest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );
        break;
    }

    return result;

  }, [properties, filters]);

  return (
    <main className="properties-page min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <section className="properties-heading mb-10 rounded-2xl bg-gradient-to-r from-blue-950 to-blue-600 px-5 py-12 text-center text-white shadow-lg sm:px-10">

          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-blue-200">
            Welcome to PropertyHub
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Find Your Perfect Property
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-blue-100 sm:text-lg">
            Explore flats, houses, rooms and commercial properties.
            Find a place that feels like home.
          </p>

        </section>

        {/* Property Filters */}
        <section className="mb-8">

          <PropertyFilters
            filters={filters}
            cities={cities}
            onFilterChange={handleFilterChange}
            onClear={handleClearFilters}
          />

        </section>

        {/* Results Heading and Add Property Button */}
        <section className="properties-results mb-6 flex flex-wrap items-center justify-between gap-4">

          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Available Properties
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredProperties.length} Properties Found
            </p>
          </div>

          <Link
            to="/properties/new"
            className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white shadow transition hover:bg-green-700"
          >
            + Add Property
          </Link>

        </section>

        {/* Loading State */}
        {loading && (
          <div className="properties-status py-16 text-center">

            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />

            <p className="font-medium text-slate-600">
              Loading properties...
            </p>

          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <h3 className="text-lg font-bold text-red-700">
              Something went wrong!
            </h3>

            <p className="mt-2 text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchProperties}
              className="mt-5 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              Try Again
            </button>

          </div>
        )}

        {/* Property Grid */}
        {!loading &&
          !error &&
          filteredProperties.length > 0 && (

            <div className="properties-grid grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {filteredProperties.map((property) => (

                <div
                  key={property.id}
                  className="space-y-3"
                >

                  {/* Existing Property Card */}
                  <PropertyCard property={property} />

                  {/* Edit and Delete Buttons */}
                  <div className="flex gap-3">

                    <Link
                      to={`/properties/${property.id}/edit`}
                      className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
                    >
                      Edit Property
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(property.id)}
                      disabled={deletingId === property.id}
                      className="flex-1 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === property.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        {/* No Properties Found */}
        {!loading &&
          !error &&
          filteredProperties.length === 0 && (

            <div className="properties-empty rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">

              <div className="mb-4 text-5xl">
                🏠
              </div>

              <h3 className="text-xl font-bold text-slate-800">
                No Properties Found
              </h3>

              <p className="mt-2 text-slate-500">
                We couldn't find properties matching your requirements.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Clear All Filters
              </button>

            </div>

          )}

      </div>

    </main>
  );
}

export default Properties;
