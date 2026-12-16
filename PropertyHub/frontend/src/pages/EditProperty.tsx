import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PropertyForm from "../components/PropertyForm";

import {
  getPropertyById,
  updateProperty,
} from "../services/api";

import type { PropertyInput } from "../types/property";

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] =
    useState<PropertyInput | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
          throw new Error("Invalid property ID.");
        }

        const data = await getPropertyById(Number(id));

        const {
  id: _propertyId,
  created_at: _createdAt,
  ...formData
} = data;

setProperty(formData);
      } catch {
        setError("Property not found or unable to load.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const handleUpdate = async (data: PropertyInput) => {
    if (!id) return;

    await updateProperty(Number(id), data);

    alert("Property updated successfully!");

    navigate("/properties");
  };

  if (loading) {
    return <p className="text-center p-10">Loading property...</p>;
  }

  if (error || !property) {
    return (
      <div className="text-center p-10">
        <p className="text-red-600 mb-4">
          {error || "Property not found."}
        </p>

        <button
          onClick={() => navigate("/properties")}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Back to Properties
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Edit Property
      </h1>

      <PropertyForm
        initialData={property}
        onSubmit={handleUpdate}
        submitText="Update Property"
      />
    </div>
  );
};

export default EditProperty;