
import React from "react";

export interface FilterValues {
  search: string;
  propertyType: string;
  city: string;
  minPrice: string;
  maxPrice: string;
  sortBy: string;
}

interface PropertyFiltersProps {
  filters: FilterValues;
  cities: string[];
  onFilterChange: (name: keyof FilterValues, value: string) => void;
  onClear: () => void;
}

const PropertyFilters: React.FC<PropertyFiltersProps> = ({
  filters,
  cities,
  onFilterChange,
  onClear,
}) => {
  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-gray-800">
          Find Your Property
        </h2>

        <button
          type="button"
          onClick={onClear}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          Clear Filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Search */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Search Property
          </label>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            placeholder="Search title, city or description"
            className={inputClass}
          />
        </div>

        {/* Property Type */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Property Type
          </label>
          <select
            value={filters.propertyType}
            onChange={(e) =>
              onFilterChange("propertyType", e.target.value)
            }
            className={inputClass}
          >
            <option value="">All Property Types</option>
            <option value="FLAT">Flat</option>
            <option value="HOUSE">House</option>
            <option value="PG">PG</option>
            <option value="ROOM">Room</option>
            <option value="COMMERCIAL">Commercial</option>
          </select>
        </div>

        {/* City */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            City
          </label>
          <select
            value={filters.city}
            onChange={(e) => onFilterChange("city", e.target.value)}
            className={inputClass}
          >
            <option value="">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Minimum Price */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Minimum Price (₹)
          </label>
          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(e) => onFilterChange("minPrice", e.target.value)}
            placeholder="Minimum budget"
            className={inputClass}
          />
        </div>

        {/* Maximum Price */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Maximum Price (₹)
          </label>
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(e) => onFilterChange("maxPrice", e.target.value)}
            placeholder="Maximum budget"
            className={inputClass}
          />
        </div>

        {/* Sorting */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Sort By
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => onFilterChange("sortBy", e.target.value)}
            className={inputClass}
          >
            <option value="newest">Newest First</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>
    </section>
  );
};

export default PropertyFilters;