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
  area_sqft: number| null ;
  is_available: boolean;
  created_at: string;
}
export type PropertyInput = Omit<
  Property,
  "id" | "created_at"
>;