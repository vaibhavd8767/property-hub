
import { useState, type FormEvent } from "react";

import { createEnquiry } from "../services/enquiryApi";

interface EnquiryFormProps {
  propertyId: number;
}

export default function EnquiryForm({
  propertyId,
}: EnquiryFormProps) {

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    setSuccess("");
    setError("");

    if (!localStorage.getItem("access_token")) {
      setError("Please login before sending an enquiry.");
      return;
    }

    if (message.trim().length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }

    try {

      setLoading(true);

      await createEnquiry({
        property_id: propertyId,
        message: message.trim(),
      });

      setSuccess(
        "Your enquiry has been sent successfully!"
      );

      setMessage("");

    } catch (err: unknown) {

      const errorMessage =
        err &&
        typeof err === "object" &&
        "response" in err
          ? "Unable to send enquiry. Check your login and input."
          : "Something went wrong. Please try again.";

      setError(errorMessage);

    } finally {

      setLoading(false);

    }
  };

  return (
    <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

      <h2 className="mb-2 text-2xl font-bold text-gray-900">
        Contact Property Owner
      </h2>

      <p className="mb-5 text-sm text-gray-600">
        Interested in this property? Send an enquiry
        directly to its owner.
      </p>

      <form onSubmit={handleSubmit}>

        <label
          htmlFor="enquiry-message"
          className="mb-2 block font-medium text-gray-700"
        >
          Your Message
        </label>

        <textarea
          id="enquiry-message"
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          rows={5}
          maxLength={2000}
          placeholder="Hello, I am interested in this property. Please share more details..."
          className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          required
        />

        <p className="mt-1 text-right text-xs text-gray-500">
          {message.length}/2000 characters
        </p>

        {error && (
          <p className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-3 text-sm text-green-600">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Enquiry"}
        </button>

      </form>

    </section>
  );
}