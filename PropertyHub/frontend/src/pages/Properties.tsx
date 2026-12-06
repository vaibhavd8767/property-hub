import { useEffect, useState } from "react";

import PropertyCard from "../components/PropertyCard";

import { getProperties } from "../services/api";

import type { Property } from "../types/property";

function Properties() {

    const [properties, setProperties] = useState<Property[]>([]);

    const [loading, setLoading] = useState<boolean>(true);

    const [error, setError] = useState<string>("");

    const [search, setSearch] = useState<string>("");

    const [propertyType, setPropertyType] = useState<string>("ALL");

    // Fetch properties from Django API
    useEffect(() => {

        const fetchProperties = async () => {

            try {

                setLoading(true);

                setError("");

                const data = await getProperties();

                setProperties(data);

            }

            catch (err) {

                console.error("API Error:", err);

                setError(
                    "Unable to load properties. Please check backend server."
                );

            }

            finally {

                setLoading(false);

            }

        };

        fetchProperties();

    }, []);

    // Search and filter properties
    const filteredProperties = properties.filter((property) => {

        const matchesSearch =
            property.title.toLowerCase().includes(search.toLowerCase()) ||
            property.city.toLowerCase().includes(search.toLowerCase());

        const matchesType =
            propertyType === "ALL" ||
            property.property_type === propertyType;

        return matchesSearch && matchesType;

    });

    // Loading state
    if (loading) {

        return (

            <div className="text-center py-20 text-xl">

                Loading properties...

            </div>

        );

    }

    // Error state
    if (error) {

        return (

            <div className="text-center py-20 text-red-600">

                {error}

                <button
                    onClick={() => window.location.reload()}
                    className="block mx-auto mt-4 bg-blue-600 text-white px-5 py-2 rounded"
                >
                    Retry
                </button>

            </div>

        );

    }

    return (

        <div className="max-w-7xl mx-auto px-5 py-10">

            <h1 className="text-3xl font-bold text-center mb-8">

                Explore Properties

            </h1>

            {/* Search and Filter */}

            <div className="flex flex-col md:flex-row gap-4 mb-8">

                <input
                    type="text"
                    placeholder="Search by property name or city..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border rounded-lg p-3 flex-1"
                />

                <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    className="border rounded-lg p-3"
                >

                    <option value="ALL">All Properties</option>

                    <option value="FLAT">Flat</option>

                    <option value="HOUSE">House</option>

                    <option value="PG">PG</option>

                    <option value="ROOM">Room</option>

                    <option value="COMMERCIAL">Commercial</option>

                </select>

            </div>

            {/* Property Count */}

            <p className="mb-5 text-gray-600">

                Total Properties: {filteredProperties.length}

            </p>

            {/* Property List */}

            {filteredProperties.length === 0 ? (

                <div className="text-center py-16 text-gray-500">

                    No properties found.

                </div>

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {filteredProperties.map((property) => (

                        <PropertyCard
                            key={property.id}
                            property={property}
                        />

                    ))}

                </div>

            )}

        </div>

    );

}

export default Properties;