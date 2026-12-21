
import api from "./api";

import type {
  Enquiry,
  CreateEnquiryPayload,
  UpdateEnquiryPayload,
} from "../types/enquiry";

// Submit a new enquiry about a property.
export const createEnquiry = async (
  data: CreateEnquiryPayload
): Promise<Enquiry> => {
  const response = await api.post<Enquiry>(
    "/enquiries/",
    data
  );

  return response.data;
};

// Get enquiries sent or received by logged-in user.
export const getEnquiries = async (): Promise<Enquiry[]> => {
  const response = await api.get<Enquiry[]>(
    "/enquiries/"
  );

  return response.data;
};

// Update enquiry status (property owner/admin only).
export const updateEnquiryStatus = async (
  id: number,
  data: UpdateEnquiryPayload
): Promise<Enquiry> => {
  const response = await api.patch<Enquiry>(
    `/enquiries/${id}/`,
    data
  );

  return response.data;
};