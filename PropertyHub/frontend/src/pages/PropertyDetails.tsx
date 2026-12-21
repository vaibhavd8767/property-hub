import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPropertyById } from "../services/api";
import type { Property } from "../types/property";
import EnquiryForm from "../components/EnquiryForm";

const PropertyDetails = () => {
  const { id } = useParams<{ id: string }>();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id || !/^\d+$/.test(id) || Number(id) < 1) {
        setError("Invalid property ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getPropertyById(Number(id));
        setProperty(data);
      } catch (err: unknown) {
        console.error("Property details error:", err);
        setError("Property not found or unable to load details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold text-blue-600">
          Loading property details...
        </p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <h2 className="text-2xl font-bold text-red-600">
          Property Not Found
        </h2>

        <p className="text-gray-600 text-center">
          {error || "This property is not available."}
        </p>

        <Link
          to="/properties"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Back to Properties
        </Link>
      </div>
    );
  }

  const formattedPrice = Number(property.price).toLocaleString(
    "en-IN",
    {
      maximumFractionDigits: 2,
    }
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-10">

      <div className="max-w-6xl mx-auto">

        {/* Navigation Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            to="/properties"
            className="text-blue-600 font-semibold hover:underline"
          >
            ← Back to Properties
          </Link>

          {/* NEW: My Enquiries Link */}
          <Link
            to="/my-enquiries"
            className="font-medium text-blue-600 hover:underline"
          >
            My Enquiries
          </Link>
        </div>

        {/* Heading */}
        <div className="mb-6">
          <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
            {property.property_type}
          </span>

          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-3">
            {property.title}
          </h1>

          <p className="text-gray-500 mt-2">
            📍 {property.address}, {property.city}
          </p>
        </div>

        {/* Property Image */}
        <div className="w-full h-64 sm:h-96 bg-gradient-to-br from-blue-100 to-gray-300 rounded-2xl flex items-center justify-center mb-8">
          <div className="text-center">
            <div className="text-7xl mb-3">🏡</div>
            <p className="text-gray-600 font-medium">
              Property image coming soon
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">

            {/* Description */}
            <section className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-4">
                Property Description
              </h2>

              <p className="text-gray-600 leading-7 whitespace-pre-line">
                {property.description}
              </p>
            </section>

            {/* Features */}
            <section className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-5">
                Property Information
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-2xl">🛏️</p>
                  <p className="font-bold text-xl mt-2">
                    {property.bedrooms}
                  </p>
                  <p className="text-gray-500 text-sm">
                    Bedrooms
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-2xl">🚿</p>
                  <p className="font-bold text-xl mt-2">
                    {property.bathrooms}
                  </p>
                  <p className="text-gray-500 text-sm">
                    Bathrooms
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-2xl">📐</p>
                  <p className="font-bold text-xl mt-2">
                    {property.area_sqft}
                  </p>
                  <p className="text-gray-500 text-sm">
                    Area (sq.ft.)
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-2xl">🏠</p>
                  <p className="font-bold text-xl mt-2">
                    {property.property_type}
                  </p>
                  <p className="text-gray-500 text-sm">
                    Type
                  </p>
                </div>

              </div>
            </section>

            {/* NEW: Enquiry Form */}
            <section className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-4">
                Send Enquiry
              </h2>

              <EnquiryForm propertyId={property.id} />
            </section>

            {/* Address */}
            <section className="bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-3">
                Location Details
              </h2>

              <p className="text-gray-600">
                {property.address}, {property.city}
              </p>
            </section>

          </div>

          {/* Price and Contact */}
          <aside>
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-6">

              <p className="text-gray-500 text-sm">
                Property Price
              </p>

              <h2 className="text-3xl font-bold text-blue-700 mt-2">
                ₹{formattedPrice}
              </h2>

              <div className="border-t border-gray-200 my-5" />

              <p className="text-gray-600 mb-2">
                Availability
              </p>

              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                  property.is_available
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {property.is_available ? "Available" : "Not Available"}
              </span>

              <div className="mt-6">
                <button
                  type="button"
                  disabled={!property.is_available}
                  onClick={() =>
                    window.alert(
                      "Seller contact functionality will be added in a future task."
                    )
                  }
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  Contact Seller
                </button>
              </div>

              <p className="text-xs text-gray-400 text-center mt-4">
                PropertyHub – Find your perfect property.
              </p>

            </div>
          </aside>

        </div>

      </div>
    </div>
  );
};

export default PropertyDetails;