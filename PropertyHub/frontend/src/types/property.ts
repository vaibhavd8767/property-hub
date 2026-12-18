
export interface Property {
  id: number;
  title: string;
  description: string;

  property_type:
    | "FLAT"
    | "HOUSE"
    | "PG"
    | "ROOM"
    | "COMMERCIAL";

  city: string;
  address: string;

  price: number | string;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number | null;

  is_available: boolean;
  created_at: string;

  owner_id?: number | null;
}

// Form input type
export interface PropertyInput {
  title: string;
  description: string;

  property_type: Property["property_type"];

  city: string;
  address: string;

  price: number | string;
  bedrooms: number | string;
  bathrooms: number | string;
  area_sqft: number | string | null;

  is_available: boolean;
}

// Backward compatibility
export type PropertyPayload = PropertyInput;
