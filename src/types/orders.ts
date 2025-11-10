import type { OrderItem } from "./orderItems.js";

/**
 * database query params
 */
export interface OrderData {
  user_id: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status?: string;
}

/**
 * Request payload - what client sends when creating an order
 * Note: tax and shipping are calculated server-side by default
 * They're optional only for admin overrides or special cases
 */
export interface OrderBody {
  user_id: string;
  items?:
    | {
        product_id: string;
        quantity: string;
      }[]
    | undefined;
  cart_id?: string | undefined;
  // OR cart_id?: string;  // Future: convert cart to order
  // Optional overrides (typically only for admin):
  tax?: string | undefined; // Only if admin wants to override calculated tax
  shipping?: string | undefined; // Only if admin wants to override calculated shipping
}

/**
 * Update payload - what client sends when updating an order
 * All fields are optional (partial update)
 * Note: Orders are typically immutable - only status updates are common
 */
export interface OrderUpdateBody {
  status?: string | undefined; // Most common: pending → processing → shipped → delivered
  tax?: string | undefined; // Admin override for corrections
  shipping?: string | undefined; // Admin override for corrections
  // Note: subtotal, total, items should NOT be updated directly
  // They should be recalculated if items change (which is rare)
}

/**
 * Response payload - what we return to client
 * Note: items is optional because:
 * - List views (GET /orders) don't need items (better performance)
 * - Detail views (GET /orders/:id) include items
 * This allows us to avoid expensive JOINs when not needed
 */
export interface Order {
  id: number;
  user_id: string;
  status: string;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  created_at: string;
  updated_at: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
  items?: OrderItem[]; // Optional: included only when fetching order details
}

/**
 * response query
 */
export type OrderQuery = {
  page?: string;
  limit?: string;
  sort?: string;
  order?: "asc" | "desc";
  user_id?: string;
  minTotal?: string;
  maxTotal?: string;
};

/**
 * filter options for database query
 */
export interface OrderFilterOptions {
  page: number;
  limit: number;
  sort: string;
  order: "ASC" | "DESC";
  userId?: number;
  minTotal: number;
  maxTotal: number;
}
