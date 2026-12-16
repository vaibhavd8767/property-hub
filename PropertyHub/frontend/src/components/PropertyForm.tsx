
import { useState } from "react";
import type { FormEvent } from "react";
import type { PropertyInput } from "../types/property";

interface PropertyFormProps {
  initialData?: PropertyInput;
  onSubmit: (data: PropertyInput) => Promise<void>;
  submitText: string;
}

const emptyForm: PropertyInput = {
  title: "",
  description: "",
  property_type: "FLAT",
  city: "",
  address: "",
  price: "",
  bedrooms: 1,
  bathrooms: 1,
  area_sqft: null,
  is_available: true,
};

const PropertyForm = ({
  initialData,
  onSubmit,
  submitText,
}: PropertyFormProps) => {
  const [form, setForm] = useState<PropertyInput>(
    initialData ?? emptyForm
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "price" ||
        name === "bedrooms" ||
        name === "bathrooms" ||
        name === "area_sqft"
          ? value === ""
            ? name === "area_sqft"
              ? null
              : ""
            : Number(value)
          : value,
    }));
  };

  const handleSubmit = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");

    if (
      !form.title.trim() ||
      !form.city.trim() ||
      !form.address.trim() ||
      !form.description.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      setError("Enter a valid property price.");
      return;
    }

    if (
      form.area_sqft !== null &&
      (
        !Number.isFinite(Number(form.area_sqft)) ||
        Number(form.area_sqft) <= 0
      )
    ) {
      setError("Enter a valid property area.");
      return;
    }

    if (
      Number(form.bedrooms) < 0 ||
      !Number.isInteger(Number(form.bedrooms))
    ) {
      setError("Enter a valid number of bedrooms.");
      return;
    }

    if (
      Number(form.bathrooms) < 0 ||
      !Number.isInteger(Number(form.bathrooms))
    ) {
      setError("Enter a valid number of bathrooms.");
      return;
    }

    setLoading(true);

    try {
      await onSubmit({
        ...form,
        price: Number(form.price),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        area_sqft:
          form.area_sqft === null
            ? null
            : Number(form.area_sqft),
      });
    } catch {
      setError(
        "Unable to save property. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-md space-y-5"
    >
      {error && (
        <p className="bg-red-100 text-red-700 p-3 rounded-lg">
          {error}
        </p>
      )}

      <div>
        <label className="block font-medium mb-2">
          Property Title *
        </label>

        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          className={inputClass}
          placeholder="Enter property title"
          required
        />
      </div>

      <div>
        <label className="block font-medium mb-2">
          Property Type *
        </label>

        <select
          name="property_type"
          value={form.property_type}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="FLAT">Flat</option>
          <option value="HOUSE">House</option>
          <option value="PG">PG</option>
          <option value="ROOM">Room</option>
          <option value="COMMERCIAL">Commercial</option>
        </select>
      </div>

      <div>
        <label className="block font-medium mb-2">
          Description *
        </label>

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className={inputClass}
          rows={4}
          placeholder="Describe your property"
          required
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-2">
            City *
          </label>

          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            className={inputClass}
            placeholder="Enter city"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            Address *
          </label>

          <input
            type="text"
            name="address"
            value={form.address}
            onChange={handleChange}
            className={inputClass}
            placeholder="Enter full address"
            required
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-2">
            Price (₹) *
          </label>

          <input
            type="number"
            name="price"
            min="1"
            value={form.price}
            onChange={handleChange}
            className={inputClass}
            placeholder="Enter property price"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            Area (sq. ft.)
          </label>

          <input
            type="number"
            name="area_sqft"
            min="1"
            value={form.area_sqft ?? ""}
            onChange={handleChange}
            className={inputClass}
            placeholder="Enter area"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-2">
            Bedrooms
          </label>

          <input
            type="number"
            name="bedrooms"
            min="0"
            step="1"
            value={form.bedrooms}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            Bathrooms
          </label>

          <input
            type="number"
            name="bathrooms"
            min="0"
            step="1"
            value={form.bathrooms}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.is_available}
          onChange={(e) =>
            setForm((previous) => ({
              ...previous,
              is_available: e.target.checked,
            }))
          }
        />

        Property is available
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
      >
        {loading ? "Saving..." : submitText}
      </button>
    </form>
  );
};

export default PropertyForm;
