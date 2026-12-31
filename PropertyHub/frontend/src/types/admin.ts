
export interface AdminDashboardStats {
  total_properties: number;
  pending_properties: number;
  approved_properties: number;
  rejected_properties: number;
  available_properties: number;
  total_users: number;
  active_users: number;
  inactive_users: number;
}

export interface AdminProperty {
  id: number;
  title: string;
  description: string;
  property_type: string;
  city: string;
  address: string;
  price: number | string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  is_available: boolean;
  verification_status: "PENDING" | "APPROVED" | "REJECTED";
  verification_note: string;
  owner: number | null;
  owner_id?: number | null;
  created_at: string;
}

export interface PendingProperty extends AdminProperty {}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
  is_superuser: boolean;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
}

export interface VerificationPayload {
  status: "APPROVED" | "REJECTED";
  verification_note: string;
}

export interface UserStatusPayload {
  is_active: boolean;
}
