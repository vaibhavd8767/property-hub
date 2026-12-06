import type { Property } from "../types/property";

interface Props {
    property: Property;
}

function PropertyCard({ property }: Props) {

    return (

        <div className="bg-white rounded-xl shadow-md p-5 border hover:shadow-xl transition">

            <div className="flex justify-between items-center mb-3">

                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                    {property.property_type}
                </span>

                <span className={
                    property.is_available
                        ? "text-green-600 text-sm"
                        : "text-red-600 text-sm"
                }>
                    {property.is_available ? "Available" : "Not Available"}
                </span>

            </div>

            <h2 className="text-xl font-bold mb-2">
                {property.title}
            </h2>

            <p className="text-gray-600 mb-3">
                {property.description}
            </p>

            <p className="text-gray-500">
                <strong>City:</strong> {property.city}
            </p>

            <p className="text-gray-500">
                <strong>Address:</strong> {property.address}
            </p>

            <p className="text-gray-500">
                <strong>Bedrooms:</strong> {property.bedrooms}
            </p>

            <p className="text-gray-500">
                <strong>Bathrooms:</strong> {property.bathrooms}
            </p>

            <p className="text-gray-500">
                <strong>Area:</strong> {property.area_sqft} Sq.ft
            </p>

            <div className="mt-4 border-t pt-3">

                <h3 className="text-2xl font-bold text-blue-700">
                    ₹{Number(property.price).toLocaleString("en-IN")}
                </h3>

            </div>

        </div>

    );
}

export default PropertyCard;