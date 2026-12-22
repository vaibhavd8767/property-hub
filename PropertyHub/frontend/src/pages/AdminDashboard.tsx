
import { useEffect, useState } from "react";

import {
  getAdminDashboard,
  getPendingProperties,
  verifyProperty,
} from "../services/adminApi";

import type {
  AdminDashboardStats,
  PendingProperty,
} from "../types/admin";


const emptyStats: AdminDashboardStats = {
  total_properties: 0,
  pending_properties: 0,
  approved_properties: 0,
  rejected_properties: 0,
  available_properties: 0,
  total_users: 0,
};


function AdminDashboard() {

  const [stats, setStats] =
    useState<AdminDashboardStats>(emptyStats);

  const [properties, setProperties] =
    useState<PendingProperty[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [processingId, setProcessingId] =
    useState<number | null>(null);


  // Load dashboard statistics and pending properties.
  const loadDashboard = async () => {

    setLoading(true);
    setError("");

    try {

      const [dashboardData, pendingData] =
        await Promise.all([
          getAdminDashboard(),
          getPendingProperties(),
        ]);

      setStats(dashboardData);
      setProperties(pendingData);

    } catch {

      setError(
        "Unable to load admin dashboard. Check admin permissions and backend."
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    void loadDashboard();
  }, []);


  // Approve or reject a property.
  const handleVerification = async (
    propertyId: number,
    action: "APPROVED" | "REJECTED"
  ) => {

    const note =
      action === "REJECTED"
        ? window.prompt("Enter rejection reason:")?.trim()
        : "Property approved by administrator.";

    if (action === "REJECTED" && !note) {
      return;
    }

    setProcessingId(propertyId);
    setError("");

    try {

      await verifyProperty(propertyId, {
        status: action,
        verification_note: note || "",
      });

      // Refresh statistics and pending property list.
      await loadDashboard();

    } catch {

      setError(
        "Property verification failed. Please try again."
      );

    } finally {

      setProcessingId(null);

    }
  };


  // Indian currency formatting.
  const formatPrice = (price: string) => {

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));

  };


  const cards = [
    {
      label: "Total Properties",
      value: stats.total_properties,
    },
    {
      label: "Pending Properties",
      value: stats.pending_properties,
    },
    {
      label: "Approved Properties",
      value: stats.approved_properties,
    },
    {
      label: "Rejected Properties",
      value: stats.rejected_properties,
    },
    {
      label: "Available Properties",
      value: stats.available_properties,
    },
    {
      label: "Registered Users",
      value: stats.total_users,
    },
  ];


  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600">
        Loading admin dashboard...
      </div>
    );
  }


  return (

    <div className="min-h-screen bg-gray-100 p-4 md:p-8">

      <div className="mx-auto max-w-7xl">

        {/* Dashboard heading */}
        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-gray-600">
            Manage PropertyHub listings and verification.
          </p>

          <button
            onClick={() => void loadDashboard()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Refresh Dashboard
          </button>

        </div>


        {/* Error message */}
        {error && (

          <div className="mb-5 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>

        )}


        {/* Dashboard statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {cards.map((card) => (

            <div
              key={card.label}
              className="rounded-xl bg-white p-6 shadow-sm"
            >

              <p className="text-sm text-gray-500">
                {card.label}
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {card.value}
              </h2>

            </div>

          ))}

        </div>


        {/* Pending property management */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">

          <div className="border-b p-5">

            <h2 className="text-xl font-bold text-gray-900">
              Pending Property Verification
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review listings before public publication.
            </p>

          </div>


          {properties.length === 0 ? (

            <div className="p-8 text-center text-gray-500">
              No pending properties available.
            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-gray-50 text-gray-600">

                  <tr>
                    <th className="p-4">Property</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>

                </thead>


                <tbody>

                  {properties.map((property) => (

                    <tr
                      key={property.id}
                      className="border-t"
                    >

                      <td className="p-4">

                        <p className="font-semibold text-gray-900">
                          {property.title}
                        </p>

                        <p className="text-gray-500">
                          {property.property_type}
                        </p>

                      </td>


                      <td className="p-4 text-gray-600">
                        {property.city}
                      </td>


                      <td className="p-4 font-medium">
                        {formatPrice(property.price)}
                      </td>


                      <td className="p-4">

                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                          PENDING
                        </span>

                      </td>


                      <td className="p-4">

                        <div className="flex flex-wrap gap-2">

                          <button
                            disabled={processingId === property.id}
                            onClick={() =>
                              void handleVerification(
                                property.id,
                                "APPROVED"
                              )
                            }
                            className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            Approve
                          </button>


                          <button
                            disabled={processingId === property.id}
                            onClick={() =>
                              void handleVerification(
                                property.id,
                                "REJECTED"
                              )
                            }
                            className="rounded-lg bg-red-600 px-3 py-2 text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Reject
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>

  );

}


export default AdminDashboard;
