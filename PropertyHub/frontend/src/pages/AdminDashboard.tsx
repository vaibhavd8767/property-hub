
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../hooks/useAuth";

import {
  getAdminDashboard,
  getAdminProperties,
  getAdminUsers,
  verifyProperty,
  deleteAdminProperty,
  updateAdminUserStatus,
} from "../services/adminApi";

import type {
  AdminDashboardStats,
  AdminProperty,
  AdminUser,
} from "../types/admin";


const emptyStats: AdminDashboardStats = {
  total_properties: 0,
  pending_properties: 0,
  approved_properties: 0,
  rejected_properties: 0,
  available_properties: 0,
  total_users: 0,
  active_users: 0,
  inactive_users: 0,
};


type AdminTab = "properties" | "users";


function AdminDashboard() {

  const { user: currentUser } = useAuth();

  const [stats, setStats] =
    useState<AdminDashboardStats>(emptyStats);

  const [properties, setProperties] =
    useState<AdminProperty[]>([]);

  const [users, setUsers] =
    useState<AdminUser[]>([]);

  const [activeTab, setActiveTab] =
    useState<AdminTab>("properties");

  const [propertySearch, setPropertySearch] =
    useState("");

  const [propertyStatus, setPropertyStatus] =
    useState("ALL");

  const [userSearch, setUserSearch] =
    useState("");

  const [userStatus, setUserStatus] =
    useState("ALL");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [processing, setProcessing] =
    useState<string | null>(null);


  // Load dashboard statistics, properties and users.
  const loadDashboard = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const [
        dashboardData,
        propertyData,
        userData,
      ] = await Promise.all([
        getAdminDashboard(),
        getAdminProperties(),
        getAdminUsers(),
      ]);

      setStats(dashboardData);
      setProperties(propertyData);
      setUsers(userData);

    } catch (err) {

      console.error("Admin dashboard loading failed:", err);

      setError(
        "Unable to load admin dashboard. Please check your login and backend APIs."
      );

    } finally {

      setLoading(false);

    }

  }, []);


  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);


  // Indian currency formatting.
  const formatPrice = (price: number | string) => {

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));

  };


  // Format dates for the dashboard.
  const formatDate = (date: string | null) => {

    if (!date) {
      return "Never";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  };


  // Filter properties using search and verification status.
  const filteredProperties = useMemo(() => {

    const search = propertySearch.toLowerCase().trim();

    return properties.filter((property) => {

      const matchesSearch = [
        property.title,
        property.city,
        property.address,
        property.property_type,
      ].some((value) =>
        value?.toLowerCase().includes(search)
      );

      const matchesStatus =
        propertyStatus === "ALL" ||
        property.verification_status === propertyStatus;

      return matchesSearch && matchesStatus;

    });

  }, [properties, propertySearch, propertyStatus]);


  // Filter users using username, email and account status.
  const filteredUsers = useMemo(() => {

    const search = userSearch.toLowerCase().trim();

    return users.filter((item) => {

      const matchesSearch =
        item.username.toLowerCase().includes(search) ||
        item.email.toLowerCase().includes(search);

      const matchesStatus =
        userStatus === "ALL" ||
        (userStatus === "ACTIVE" && item.is_active) ||
        (userStatus === "INACTIVE" && !item.is_active);

      return matchesSearch && matchesStatus;

    });

  }, [users, userSearch, userStatus]);


  // Approve or reject a property.
  const handleVerification = async (
    propertyId: number,
    action: "APPROVED" | "REJECTED"
  ) => {

    let note = "";

    if (action === "REJECTED") {

      const enteredNote = window.prompt(
        "Enter the reason for rejecting this property:"
      );

      if (enteredNote === null) {
        return;
      }

      note = enteredNote.trim();

      if (!note) {
        window.alert("Please enter a rejection reason.");
        return;
      }

    } else {

      const confirmed = window.confirm(
        "Are you sure you want to approve this property?"
      );

      if (!confirmed) {
        return;
      }

      note = "Property approved by administrator.";

    }

    setProcessing(`property-${propertyId}`);
    setError("");
    setSuccess("");

    try {

      await verifyProperty(propertyId, {
        status: action,
        verification_note: note,
      });

      setSuccess(
        `Property ${action.toLowerCase()} successfully.`
      );

      await loadDashboard();

    } catch (err) {

      console.error("Property verification failed:", err);

      setError("Unable to update property verification status.");

    } finally {

      setProcessing(null);

    }

  };


  // Delete a property permanently.
  const handleDeleteProperty = async (propertyId: number) => {

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this property?"
    );

    if (!confirmed) {
      return;
    }

    setProcessing(`property-${propertyId}`);
    setError("");
    setSuccess("");

    try {

      await deleteAdminProperty(propertyId);

      setSuccess("Property deleted successfully.");

      await loadDashboard();

    } catch (err) {

      console.error("Property deletion failed:", err);

      setError("Unable to delete this property.");

    } finally {

      setProcessing(null);

    }

  };


  // Activate or deactivate a user.
  const handleUserStatus = async (item: AdminUser) => {

    const nextStatus = !item.is_active;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${item.username}?`
    );

    if (!confirmed) {
      return;
    }

    setProcessing(`user-${item.id}`);
    setError("");
    setSuccess("");

    try {

      await updateAdminUserStatus(item.id, {
        is_active: nextStatus,
      });

      setSuccess(
        `${item.username} ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`
      );

      await loadDashboard();

    } catch (err) {

      console.error("User status update failed:", err);

      setError("Unable to update user account status.");

    } finally {

      setProcessing(null);

    }

  };


  // Dashboard statistic cards.
  const cards = [
    {
      label: "Total Properties",
      value: stats.total_properties,
      color: "border-blue-500",
    },
    {
      label: "Pending Properties",
      value: stats.pending_properties,
      color: "border-yellow-500",
    },
    {
      label: "Approved Properties",
      value: stats.approved_properties,
      color: "border-green-500",
    },
    {
      label: "Rejected Properties",
      value: stats.rejected_properties,
      color: "border-red-500",
    },
    {
      label: "Available Properties",
      value: stats.available_properties,
      color: "border-indigo-500",
    },
    {
      label: "Total Users",
      value: stats.total_users,
      color: "border-purple-500",
    },
    {
      label: "Active Users",
      value: stats.active_users,
      color: "border-emerald-500",
    },
    {
      label: "Inactive Users",
      value: stats.inactive_users,
      color: "border-orange-500",
    },
  ];


  if (loading) {

    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

          <p className="font-medium text-gray-600">
            Loading PropertyHub Admin Dashboard...
          </p>
        </div>
      </div>
    );

  }


  return (

    <div className="min-h-screen bg-slate-100 px-3 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Dashboard heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Welcome, {currentUser?.username || "Administrator"}.
              Manage users and properties from one place.
            </p>

          </div>

          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Refresh Dashboard
          </button>

        </div>


        {/* Success message */}
        {success && (

          <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">

            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              className="font-bold"
              aria-label="Close success message"
            >
              ×
            </button>

          </div>

        )}


        {/* Error message */}
        {error && (

          <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="font-bold"
              aria-label="Close error message"
            >
              ×
            </button>

          </div>

        )}


        {/* Statistics cards */}
        <section className="mb-8">

          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Overview
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {cards.map((card) => (

              <div
                key={card.label}
                className={`rounded-xl border-l-4 ${card.color} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
              >

                <p className="text-sm font-medium text-gray-500">
                  {card.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {card.value}
                </p>

              </div>

            ))}

          </div>

        </section>


        {/* Management tabs */}
        <div className="mb-5 flex flex-wrap gap-3 border-b border-gray-200">

          <button
            type="button"
            onClick={() => setActiveTab("properties")}
            className={`border-b-2 px-4 py-3 font-semibold transition ${
              activeTab === "properties"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Property Management ({properties.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`border-b-2 px-4 py-3 font-semibold transition ${
              activeTab === "users"
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            User Management ({users.length})
          </button>

        </div>


        {/* PROPERTY MANAGEMENT */}
        {activeTab === "properties" && (

          <section className="overflow-hidden rounded-xl bg-white shadow-sm">

            <div className="border-b border-gray-200 p-5">

              <h2 className="text-xl font-bold text-gray-900">
                Property Management
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review, approve, reject and delete submitted properties.
              </p>


              {/* Property search and filter */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                <input
                  type="search"
                  value={propertySearch}
                  onChange={(event) =>
                    setPropertySearch(event.target.value)
                  }
                  placeholder="Search title, city, address..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <select
                  value={propertyStatus}
                  onChange={(event) =>
                    setPropertyStatus(event.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="ALL">All Properties</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>

              </div>

            </div>


            {filteredProperties.length === 0 ? (

              <div className="p-10 text-center text-gray-500">
                No properties found.
              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[950px] text-left text-sm">

                  <thead className="bg-gray-50 text-gray-600">

                    <tr>
                      <th className="p-4">Property</th>
                      <th className="p-4">Owner</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Actions</th>
                    </tr>

                  </thead>

                  <tbody>

                    {filteredProperties.map((property) => {

                      const ownerId =
                        property.owner_id ?? property.owner;

                      const owner = users.find(
                        (item) => item.id === ownerId
                      );

                      const isProcessing =
                        processing === `property-${property.id}`;

                      return (

                        <tr
                          key={property.id}
                          className="border-t border-gray-100 hover:bg-gray-50"
                        >

                          <td className="p-4">

                            <p className="font-semibold text-gray-900">
                              {property.title}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {property.property_type}
                            </p>

                          </td>


                          <td className="p-4">

                            <p className="font-medium text-gray-800">
                              {owner?.username ||
                                (ownerId
                                  ? `User #${ownerId}`
                                  : "Unknown")}
                            </p>

                          </td>


                          <td className="p-4 text-gray-600">
                            {property.city}
                          </td>


                          <td className="p-4 font-semibold text-gray-800">
                            {formatPrice(property.price)}
                          </td>


                          <td className="p-4">

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                property.verification_status === "APPROVED"
                                  ? "bg-green-100 text-green-800"
                                  : property.verification_status === "REJECTED"
                                    ? "bg-red-100 text-red-800"
                                    : "bg-yellow-100 text-yellow-800"
                              }`}
                            >
                              {property.verification_status}
                            </span>

                          </td>


                          <td className="p-4">

                            <div className="flex flex-wrap gap-2">

                              {property.verification_status !== "APPROVED" && (

                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    void handleVerification(
                                      property.id,
                                      "APPROVED"
                                    )
                                  }
                                  className="rounded-md bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                  Approve
                                </button>

                              )}


                              {property.verification_status !== "REJECTED" && (

                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    void handleVerification(
                                      property.id,
                                      "REJECTED"
                                    )
                                  }
                                  className="rounded-md bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                                >
                                  Reject
                                </button>

                              )}


                              <button
                                type="button"
                                disabled={isProcessing}
                                onClick={() =>
                                  void handleDeleteProperty(property.id)
                                }
                                className="rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                Delete
                              </button>

                            </div>

                          </td>

                        </tr>

                      );

                    })}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        )}


        {/* USER MANAGEMENT */}
        {activeTab === "users" && (

          <section className="overflow-hidden rounded-xl bg-white shadow-sm">

            <div className="border-b border-gray-200 p-5">

              <h2 className="text-xl font-bold text-gray-900">
                User Management
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                View registered users and control account activation.
              </p>


              {/* User search and status filter */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                <input
                  type="search"
                  value={userSearch}
                  onChange={(event) =>
                    setUserSearch(event.target.value)
                  }
                  placeholder="Search username or email..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <select
                  value={userStatus}
                  onChange={(event) =>
                    setUserStatus(event.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="ALL">All Users</option>
                  <option value="ACTIVE">Active Users</option>
                  <option value="INACTIVE">Inactive Users</option>
                </select>

              </div>

            </div>


            {filteredUsers.length === 0 ? (

              <div className="p-10 text-center text-gray-500">
                No users found.
              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[850px] text-left text-sm">

                  <thead className="bg-gray-50 text-gray-600">

                    <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Registered</th>
                      <th className="p-4">Last Login</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>

                  </thead>


                  <tbody>

                    {filteredUsers.map((item) => {

                      const isCurrentUser =
                        item.id === currentUser?.id;

                      const isProtected =
                        isCurrentUser || item.is_superuser;

                      const isProcessing =
                        processing === `user-${item.id}`;

                      return (

                        <tr
                          key={item.id}
                          className="border-t border-gray-100 hover:bg-gray-50"
                        >

                          <td className="p-4">

                            <p className="font-semibold text-gray-900">
                              {item.username}
                            </p>

                            <p className="text-xs text-gray-500">
                              ID: {item.id}
                            </p>

                          </td>


                          <td className="p-4 text-gray-600">
                            {item.email}
                          </td>


                          <td className="p-4">

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.is_staff
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {item.is_staff ? "Admin" : "User"}
                            </span>

                          </td>


                          <td className="p-4 text-gray-600">
                            {formatDate(item.date_joined)}
                          </td>


                          <td className="p-4 text-gray-600">
                            {formatDate(item.last_login)}
                          </td>


                          <td className="p-4">

                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold ${
                                item.is_active
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {item.is_active ? "ACTIVE" : "INACTIVE"}
                            </span>

                          </td>


                          <td className="p-4">

                            <button
                              type="button"
                              disabled={isProtected || isProcessing}
                              title={
                                isCurrentUser
                                  ? "You cannot deactivate your own account."
                                  : item.is_superuser
                                    ? "Superuser status is protected."
                                    : ""
                              }
                              onClick={() =>
                                void handleUserStatus(item)
                              }
                              className={`rounded-md px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 ${
                                item.is_active
                                  ? "bg-red-600 hover:bg-red-700"
                                  : "bg-green-600 hover:bg-green-700"
                              }`}
                            >
                              {item.is_active
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                          </td>

                        </tr>

                      );

                    })}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        )}

      </div>

    </div>

  );

}


export default AdminDashboard;
