
import { useEffect, useMemo, useState } from "react";
import PropertyCard from "../components/PropertyCard";
import { getProperties } from "../services/api";
import type { Property } from "../types/property";

function Properties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [propertyType, setPropertyType] = useState("ALL");

  // Load properties from backend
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
          : "Unable to load properties."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  // Search and filter properties
  const filteredProperties = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesSearch =
        property.title.toLowerCase().includes(searchText) ||
        property.city.toLowerCase().includes(searchText) ||
        property.property_type.toLowerCase().includes(searchText);

      const matchesType =
        propertyType === "ALL" ||
        property.property_type === propertyType;

      return matchesSearch && matchesType;
    });
  }, [properties, search, propertyType]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page heading */}
        <section className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-blue-600">
            PropertyHub
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Find Your Perfect Property
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-500 sm:text-lg">
            Explore flats, houses, rooms and commercial properties.
            Find a place that feels like home.
          </p>
        </section>

        {/* Search and filter */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row">

            <div className="flex-1">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Search Properties
              </label>

              <input
                type="text"
                placeholder="Search by title, city or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="w-full md:w-64">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Property Type
              </label>

              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="ALL">All Properties</option>
                <option value="FLAT">Flat</option>
                <option value="HOUSE">House</option>
                <option value="PG">PG</option>
                <option value="ROOM">Room</option>
                <option value="COMMERCIAL">Commercial</option>
              </select>
            </div>
          </div>
        </section>

        {/* Property count */}
        <section className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Available Properties
          </h2>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            {filteredProperties.length} Properties Found
          </span>
        </section>

        {/* Loading */}
        {loading && (
          <div className="py-16 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
            <p className="font-medium text-slate-600">
              Loading properties...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="mb-4 text-red-700">{error}</p>

            <button
              onClick={fetchProperties}
              className="rounded-lg bg-red-600 px-5 py-2 font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredProperties.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <h3 className="text-xl font-bold text-slate-800">
              No Properties Found
            </h3>

            <p className="mt-2 text-slate-500">
              Try another search or select a different property type.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setPropertyType("ALL");
              }}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Property grid */}
        {!loading && !error && filteredProperties.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default Properties;
