import type { PoolClient } from "pg";

import pool from "../db/index.js";

import type { OrderItem, OrderItemData } from "../types/orderItems.js";

export class OrderItemsModel {
  /**
   * Get all order items for a specific order
   * @param orderId - The order ID to get items for
   * @returns Array of order items
   */
  static async findByOrderId(orderId: string): Promise<OrderItem[]> {
    const query = `
      SELECT 
        order_items.id,
        order_items.order_id,
        order_items.product_id,
        order_items.quantity,
        order_items.price,
        order_items.subtotal,
        products.name,
        products.description
      FROM order_items
      INNER JOIN products ON order_items.product_id = products.id
      WHERE order_items.order_id = $1
      ORDER BY order_items.id
    `;

    const result = await pool.query(query, [orderId]);

    return result.rows;
  }

  /**
   * Get a single order item by its ID
   * @param id - The order item ID
   * @returns Order item or null if not found
   */
  static async findById(id: string): Promise<OrderItem | null> {
    const query = `
      SELECT 
        order_items.id,
        order_items.order_id,
        order_items.product_id,
        order_items.quantity,
        order_items.price,
        order_items.subtotal,
        products.name,
        products.description
      FROM order_items 
      INNER JOIN products ON order_items.product_id = products.id 
      WHERE order_items.id = $1 
      ORDER BY order_items.id
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;
  }

  /**
   * Create a new order item
   * @param data - Order item data (order_id, product_id, quantity, price, subtotal)
   * @client Optional database client for transactions
   * @returns Created order item
   */
  static async create(
    data: {
      order_id: number;
      product_id: number;
      quantity: number;
      price: number;
      subtotal: number;
    },
    client?: PoolClient
  ) {
    const { order_id, product_id, quantity, price, subtotal } = data;

    const queryClient = client || pool;

    const query = `
      INSERT INTO order_items (order_id, product_id, quantity, price, subtotal) VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const params = [order_id, product_id, quantity, price, subtotal];

    const result = await queryClient.query(query, params);

    if (!result.rows[0]) {
      throw new Error("Failed to create order item: no data returned");
    }

    return result.rows[0];
  }

  /**
   * Update an order item
   * Note: Order items are typically immutable after creation for audit purposes
   * This should rarely be used - only for admin corrections
   * @param id - Order item ID
   * @param data - Data to update (usually only quantity if allowed)
   * @param client - Optional database client for transactions
   * @returns Updated order item or null if not found
   */
  static async update(
    id: string,
    data: {
      quantity?: number;
      price?: number;
      subtotal?: number;
    },
    client?: PoolClient
  ): Promise<OrderItemData | null> {
    const queryClient = client || pool;

    // Build dynamic UPDATE query based on provided fields
    const setClauses: string[] = [];
    const params: number[] = [];
    let paramIndex = 1;

    if (data.quantity !== undefined) {
      setClauses.push(`quantity = $${paramIndex}`);
      params.push(data.quantity);
      paramIndex++;
    }

    if (data.price !== undefined) {
      setClauses.push(`price = $${paramIndex}`);
      params.push(data.price);
      paramIndex++;
    }

    if (data.subtotal !== undefined) {
      setClauses.push(`subtotal = $${paramIndex}`);
      params.push(data.subtotal);
      paramIndex++;
    }

    // If no fields to update, return existing item
    if (setClauses.length === 0) {
      return await this.findById(id);
    }

    // Add WHERE clause
    const whereClause = `WHERE id = $${paramIndex}`;
    params.push(parseInt(id));

    const query = `
      UPDATE order_items 
      SET ${setClauses.join(", ")}
      ${whereClause}
      RETURNING *
    `;

    const result = await queryClient.query(query, params);

    if (!result.rows[0]) {
      return null; // Order item not found
    }

    return result.rows[0];
  }

  /**
   * Delete an order item
   * Note: This should rarely be used - order items are typically immutable
   * @param id - Order item ID
   * @param client - Optional database client for transactions
   * @returns true if deleted, false if not found
   */
  static async delete(id: string, client?: PoolClient): Promise<boolean> {
    const queryClient = client || pool;

    const query = `
      DELETE FROM order_items 
      WHERE id = $1
    `;

    const result = await queryClient.query(query, [id]);

    return (result.rowCount ?? 0) > 0;
  }
}
