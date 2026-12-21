
import { useEffect, useState } from "react";

import {
  getEnquiries,
  updateEnquiryStatus,
} from "../services/enquiryApi";

import type {
  Enquiry,
  EnquiryStatus,
} from "../types/enquiry";

export default function Enquiries() {

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadEnquiries = async () => {

    try {

      setLoading(true);

      const data = await getEnquiries();

      setEnquiries(data);

    } catch {

      setError(
        "Unable to load enquiries. Please login again."
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    void loadEnquiries();
  }, []);

  const changeStatus = async (
    id: number,
    status: EnquiryStatus
  ) => {

    try {

      const updated = await updateEnquiryStatus(
        id,
        { status }
      );

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === id ? updated : item
        )
      );

    } catch {

      setError(
        "You are not authorized to update this enquiry."
      );

    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        Loading enquiries...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">

      <h1 className="mb-2 text-3xl font-bold text-gray-900">
        My Enquiries
      </h1>

      <p className="mb-8 text-gray-600">
        Manage enquiries sent and received.
      </p>

      {error && (
        <p className="mb-4 text-red-600">
          {error}
        </p>
      )}

      {enquiries.length === 0 ? (

        <div className="rounded-xl border p-8 text-center">
          <h2 className="text-xl font-semibold">
            No enquiries found
          </h2>

          <p className="mt-2 text-gray-500">
            Your property enquiries will appear here.
          </p>
        </div>

      ) : (

        <div className="grid gap-5">

          {enquiries.map((enquiry) => (

            <article
              key={enquiry.id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >

              <div className="flex flex-wrap items-center justify-between gap-3">

                <h2 className="text-xl font-bold">
                  {enquiry.property_title}
                </h2>

                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                  {enquiry.status}
                </span>

              </div>

              <p className="mt-4 text-gray-700">
                {enquiry.message}
              </p>

              <div className="mt-4 text-sm text-gray-500">
                From: {enquiry.sender_username}
              </div>

              <div className="mt-1 text-sm text-gray-500">
                Submitted:{" "}
                {new Date(
                  enquiry.created_at
                ).toLocaleString()}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">

                {(
                  [
                    "READ",
                    "REPLIED",
                    "CLOSED",
                  ] as EnquiryStatus[]
                ).map((status) => (

                  <button
                    key={status}
                    onClick={() =>
                      changeStatus(
                        enquiry.id,
                        status
                      )
                    }
                    disabled={
                      enquiry.status === status
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 disabled:opacity-40"
                  >
                    Mark {status}
                  </button>

                ))}

              </div>

            </article>

          ))}

        </div>

      )}

    </main>
  );
}
