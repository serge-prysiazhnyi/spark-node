/**
 * Database query params - used for INSERT/UPDATE operations
 */
export interface OrderItemData {
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  subtotal: number;
}

/**
 * Request payload - what client sends when creating order items
 * Note: price and subtotal are calculated server-side, not sent from client
 */
export interface OrderItemBody {
  product_id: string;
  quantity: string;
}

/**
 * Response payload - what we return to client
 */
export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  subtotal: number;
  name: string;
  description: string;
}
