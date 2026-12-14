
import { Link } from "react-router-dom";
import type { Property } from "../types/property";

interface Props {
  property: Property;
}

function PropertyCard({ property }: Props) {
  const formattedPrice = Number(property.price).toLocaleString("en-IN");

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* Property header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700">
          {property.property_type}
        </span>

        <span
          className={`text-xs font-bold ${
            property.is_available
              ? "text-green-600"
              : "text-red-600"
          }`}
        >
          ● {property.is_available ? "Available" : "Not Available"}
        </span>
      </div>

      {/* Property information */}
      <div className="p-5">
        <h2 className="mb-2 text-xl font-bold text-slate-900 transition group-hover:text-blue-700">
          {property.title}
        </h2>

        <p className="mb-5 line-clamp-3 min-h-16 text-sm leading-6 text-slate-500">
          {property.description || "No description available."}
        </p>

        <div className="mb-5 space-y-2 text-sm text-slate-600">
          <p>
            <span className="font-semibold text-slate-800">Location:</span>{" "}
            {property.city}
          </p>

          <p>
            <span className="font-semibold text-slate-800">Address:</span>{" "}
            {property.address}
          </p>
        </div>

        {/* Property features */}
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
          <div>
            <p className="text-lg font-bold text-slate-800">
              {property.bedrooms}
            </p>
            <p className="text-xs text-slate-500">Bedrooms</p>
          </div>

          <div>
            <p className="text-lg font-bold text-slate-800">
              {property.bathrooms}
            </p>
            <p className="text-xs text-slate-500">Bathrooms</p>
          </div>

          <div>
            <p className="text-lg font-bold text-slate-800">
              {property.area_sqft}
            </p>
            <p className="text-xs text-slate-500">Sq.ft</p>
          </div>
        </div>
      </div>

      {/* Property price */}
      <div className="border-t border-slate-100 px-5 py-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Property Price
        </p>

        <p className="mt-1 text-2xl font-extrabold text-blue-700">
          ₹{formattedPrice}
        </p>

        {/* View Details Navigation */}
        <Link
          to={`/properties/${property.id}`}
          className="mt-4 block w-full rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
        >
          View Details →
        </Link>
      </div>

    </article>
  );
}

export default PropertyCard;
