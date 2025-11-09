import pool from "../db/index.js";

// import types

export class OrderItemsModel {
  /**
   * Get all order items for a specific order
   * @param orderId - The order ID to get items for
   * @returns Array of order items
   */
  static async findByOrderId(orderId: string) {
    // TODO: Implement query to get all items for an order
  }

  /**
   * Get a single order item by its ID
   * @param id - The order item ID
   * @returns Order item or null if not found
   */
  static async findById(id: string) {
    // TODO: Implement query to get a single order item
  }

  /**
   * Create a new order item
   * @param data - Order item data (order_id, product_id, quantity, price, subtotal)
   * @returns Created order item
   */
  static async create(data: {
    order_id: number;
    product_id: number;
    quantity: number;
    price: number;
    subtotal: number;
  }) {
    // TODO: Implement INSERT query
  }

  /**
   * Update an order item
   * Note: Order items are typically immutable after creation for audit purposes
   * @param id - Order item ID
   * @param data - Data to update (usually only quantity if allowed)
   * @returns Updated order item
   */
  static async update(
    id: string,
    data: {
      quantity?: number;
      price?: number;
      subtotal?: number;
    }
  ) {
    // TODO: Implement UPDATE query
  }

  /**
   * Delete an order item
   * @param id - Order item ID
   * @returns true if deleted, false if not found
   */
  static async delete(id: string) {
    // TODO: Implement DELETE query
  }
}


