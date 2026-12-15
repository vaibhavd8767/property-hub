import { useNavigate } from "react-router-dom";
import PropertyForm from "../components/PropertyForm";
import { createProperty } from "../services/api";

const AddProperty = () => {
  const navigate = useNavigate();

  const handleAddProperty = async (
    data: Parameters<typeof createProperty>[0]
  ) => {
    await createProperty(data);

    alert("Property added successfully!");

    navigate("/properties");
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">
        Add New Property
      </h1>

      <p className="text-gray-600 mb-6">
        Enter your property details below.
      </p>

      <PropertyForm
        onSubmit={handleAddProperty}
        submitText="Add Property"
      />
    </div>
  );
};

export default AddProperty;