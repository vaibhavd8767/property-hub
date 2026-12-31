
import api from "./api";

import type {
  AdminDashboardStats,
  AdminProperty,
  AdminUser,
  VerificationPayload,
  UserStatusPayload,
} from "../types/admin";

// Fetch dashboard statistics from PostgreSQL through Django.
export const getAdminDashboard = async (): Promise<AdminDashboardStats> => {
  const response = await api.get<AdminDashboardStats>(
    "/properties/admin/dashboard/"
  );

  return response.data;
};

// Fetch all properties for admin management.
export const getAdminProperties = async (): Promise<AdminProperty[]> => {
  const response = await api.get<AdminProperty[]>(
    "/properties/admin/all/"
  );

  return response.data;
};

// Fetch pending properties.
export const getPendingProperties = async (): Promise<AdminProperty[]> => {
  const response = await api.get<AdminProperty[]>(
    "/properties/admin/pending/"
  );

  return response.data;
};

// Approve or reject a property.
export const verifyProperty = async (
  propertyId: number,
  payload: VerificationPayload
): Promise<void> => {
  await api.patch(
    `/properties/admin/properties/${propertyId}/verification/`,
    payload
  );
};

// Permanently delete a property.
export const deleteAdminProperty = async (
  propertyId: number
): Promise<void> => {
  await api.delete(
    `/properties/admin/properties/${propertyId}/delete/`
  );
};

// Fetch registered users.
export const getAdminUsers = async (): Promise<AdminUser[]> => {
  const response = await api.get<AdminUser[]>(
    "/auth/admin/users/"
  );

  return response.data;
};

// Activate or deactivate a registered user.
export const updateAdminUserStatus = async (
  userId: number,
  payload: UserStatusPayload
): Promise<void> => {
  await api.patch(
    `/auth/admin/users/${userId}/status/`,
    payload
  );
};
