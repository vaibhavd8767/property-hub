export interface Property {
  id: number;
  title: string;
  description: string;
  property_type: "FLAT" | "HOUSE" | "PG" | "ROOM" | "COMMERCIAL";
  city: string;
  address: string;
  price: string | number;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  is_available: boolean;
  created_at: string;
}