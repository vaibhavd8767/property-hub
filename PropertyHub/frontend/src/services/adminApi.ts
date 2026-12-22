
import api from "./api";

import type {
  AdminDashboardStats,
  PendingProperty,
  VerificationPayload,
} from "../types/admin";

// Fetch dashboard statistics.
export const getAdminDashboard = async () => {
  const response = await api.get<AdminDashboardStats>(
    "/properties/admin/dashboard/"
  );

  return response.data;
};

// Fetch properties waiting for verification.
export const getPendingProperties = async () => {
  const response = await api.get<PendingProperty[]>(
    "/properties/admin/pending/"
  );

  return response.data;
};

// Approve or reject a property.
export const verifyProperty = async (
  propertyId: number,
  payload: VerificationPayload
) => {
  const response = await api.patch(
    `/properties/admin/properties/${propertyId}/verification/`,
    payload
  );

  return response.data;
};
