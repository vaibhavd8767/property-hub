
export type EnquiryStatus =
  | "NEW"
  | "READ"
  | "REPLIED"
  | "CLOSED";

export interface Enquiry {
  id: number;
  property_id: number;
  property_title: string;
  sender_id: number;
  sender_username: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateEnquiryPayload {
  property_id: number;
  message: string;
}

export interface UpdateEnquiryPayload {
  status: EnquiryStatus;
}