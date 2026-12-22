
export interface AdminDashboardStats {
  total_properties: number;
  pending_properties: number;
  approved_properties: number;
  rejected_properties: number;
  available_properties: number;
  total_users: number;
}

export interface PendingProperty {
  id: number;
  title: string;
  property_type: string;
  city: string;
  address: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  is_available: boolean;
  verification_status: string;
  verification_note: string;
  owner: number | null;
}

export interface VerificationPayload {
  status: "APPROVED" | "REJECTED";
  verification_note: string;
}
