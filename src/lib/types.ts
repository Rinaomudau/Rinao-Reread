export const CONDITIONS = ["Like New", "Good", "Fair", "Well Loved"] as const;
export type Condition = (typeof CONDITIONS)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  condition: Condition;
  /** Price in South African Rand */
  price: number;
  description: string;
  inStock: boolean;
  /** Hex colour that drives the generated cover artwork */
  coverColor: string;
}

export type SortKey = "title" | "price-asc" | "price-desc";

export type DeliveryId = "collect" | "pickup" | "courier" | "express";
export type PaymentId = "card" | "eft" | "cod" | "instalments";

export interface Address {
  street: string;
  suburb: string;
  city: string;
  postalCode: string;
}

export interface OrderRequest {
  name: string;
  phone: string;
  email?: string;
  bookIds: string[];
  delivery: DeliveryId;
  address?: Address;
  payment: PaymentId;
  /** Number of monthly payments when payment === "instalments" */
  instalments?: number;
}

export interface Totals {
  subtotal: number;
  deliveryFee: number;
  total: number;
}
