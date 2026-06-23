export interface User {
  id: string;
  email: string;
  username: string;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
}

export type PropertyType = "Apartment" | "House" | "Studio";

export interface Property {
  id: string;
  title: string;
  description: string;
  price: number;
  city: string;
  country: string;
  propertyType: PropertyType;
  imageUrls: string[];
  userId: string;
  username: string;
  phone?: string;
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface FilterParams {
  city: string;
  minPrice: string;
  maxPrice: string;
  type: string;
  search: string;
}
