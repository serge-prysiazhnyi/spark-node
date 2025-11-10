import type { PoolClient } from "pg";

import pool from "../db/index.js";
import type { OrderData, Order, OrderFilterOptions } from "../types/orders.js";

import type { PaginatedResponse } from "../types/shared.js";
export class OrderModel {
  /**
   * Get all orders
   */
  static async findAll(
    options: OrderFilterOptions
  ): Promise<PaginatedResponse<Order>> {
    const { page, limit, sort, order, userId, minTotal, maxTotal } = options;

    const offset = limit * (page - 1);

    let whereClause = `
    WHERE total BETWEEN $1 and $2
    `;

    const params = [minTotal, maxTotal];

    if (userId) {
      whereClause += ` AND user_id=$${params.length + 1}`;

      params.push(userId);
    }

    const allowedSortColumns = ["id", "user_id", "total", "created_at"];
    const sortColumn = allowedSortColumns.includes(sort) ? sort : "id";

    const limitParam = params.length + 1;
    const offsetParam = params.length + 2;

    try {
      // Get total count (no need to JOIN users for count)
      const countQuery = `SELECT COUNT(orders.id) as total FROM orders ${whereClause}`;
      const countResult = await pool.query(countQuery, params);
      const total = parseInt(countResult.rows[0].total);

      const ordersQuery = `
        SELECT 
          orders.id,
          orders.user_id,
          orders.status,
          orders.subtotal,
          orders.tax,
          orders.shipping,
          orders.total,
          orders.created_at,
          orders.updated_at,
          json_build_object(
            'id', users.id,
            'name', users.name,
            'email', users.email
          ) as user
        FROM orders 
        INNER JOIN users ON orders.user_id = users.id
        ${whereClause} 
        ORDER BY orders.${sortColumn} ${order} 
        LIMIT $${limitParam} OFFSET $${offsetParam}
      `;

      const ordersResult = await pool.query(ordersQuery, [
        ...params,
        limit,
        offset,
      ]);

      return {
        data: ordersResult.rows,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      };
    } catch (err) {
      throw new Error(`Database error: ${err}`);
    }
  }
  /**
   * Get a single order by ID with all order items
   * Uses a single query with aggregation to fetch order and items together
   */
  static async findById(id: string): Promise<Order | null> {
    const query = `
      SELECT
        orders.id,
        orders.user_id,
        orders.status,
        orders.subtotal,
        orders.tax,
        orders.shipping,
        orders.total,
        orders.created_at,
        orders.updated_at,
        json_build_object(
          'id', users.id,
          'name', users.name,
          'email', users.email
        ) as user,
        COALESCE(
          json_agg(
            json_build_object(
              'id', order_items.id,
              'order_id', order_items.order_id,
              'product_id', order_items.product_id,
              'quantity', order_items.quantity,
              'price', order_items.price,
              'subtotal', order_items.subtotal,
              'name', products.name,
              'description', products.description
            )
          ) FILTER (WHERE order_items.id IS NOT NULL),
          '[]'::json
        ) as items
      FROM orders 
      INNER JOIN users ON orders.user_id = users.id
      LEFT JOIN order_items ON order_items.order_id = orders.id
      LEFT JOIN products ON order_items.product_id = products.id
      WHERE orders.id = $1
      GROUP BY 
        orders.id,
        orders.user_id,
        orders.status,
        orders.subtotal,
        orders.tax,
        orders.shipping,
        orders.total,
        orders.created_at,
        orders.updated_at,
        users.id,
        users.name,
        users.email
    `;

    const result = await pool.query(query, [id]);

    if (!result.rows[0]) {
      return null;
    }

    return result.rows[0];
  }
  /**
   * Create a new order
   * @param orderData - Order data to create
   * @param client - Optional database client for transactions
   * @returns Created order
   */
  static async create(
    orderData: OrderData,
    client?: PoolClient
  ): Promise<Order> {
    const { user_id, subtotal, tax, shipping, total, status } = orderData;

    // Use provided client for transactions, or fall back to pool
    const queryPool = client || pool;

    // Always include status (use default 'pending' if not provided)
    // This is simpler than conditional queries
    const query = `
      INSERT INTO orders (user_id, subtotal, tax, shipping, total, status)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const params = [
      user_id,
      subtotal,
      tax ?? 0, // Use 0 if not provided (matches DB default)
      shipping ?? 0, // Use 0 if not provided (matches DB default)
      total,
      status ?? "pending", // Use 'pending' if not provided (matches DB default)
    ];

    const result = await queryPool.query(query, params);

    if (!result.rows[0]) {
      throw new Error("Failed to create order: no data returned");
    }

    return result.rows[0];
  }
  /**
   * Update an order by ID (partial update)
   * Only updates fields that are provided
   * @param id - Order ID to update
   * @param updates - Partial order data to update
   * @param client - Optional database client for transactions
   * @returns Updated order or null if not found
   */
  static async update(
    id: string,
    updates: Partial<OrderData>,
    client?: PoolClient
  ): Promise<Order | null> {
    const queryClient = client || pool;

    // Build dynamic UPDATE query based on provided fields
    const setClauses: string[] = [];
    const params: (string | number)[] = [];
    let paramIndex = 1;

    if (updates.status !== undefined) {
      setClauses.push(`status = $${paramIndex}`);
      params.push(updates.status);
      paramIndex++;
    }

    if (updates.tax !== undefined) {
      setClauses.push(`tax = $${paramIndex}`);
      params.push(updates.tax);
      paramIndex++;
    }

    if (updates.shipping !== undefined) {
      setClauses.push(`shipping = $${paramIndex}`);
      params.push(updates.shipping);
      paramIndex++;
    }

    if (updates.subtotal !== undefined) {
      setClauses.push(`subtotal = $${paramIndex}`);
      params.push(updates.subtotal);
      paramIndex++;
    }

    if (updates.total !== undefined) {
      setClauses.push(`total = $${paramIndex}`);
      params.push(updates.total);
      paramIndex++;
    }

    // If no fields to update, return existing order
    if (setClauses.length === 0) {
      return await this.findById(id);
    }

    // Always update updated_at timestamp
    setClauses.push(`updated_at = NOW()`);

    // Add WHERE clause
    const whereClause = `WHERE id = $${paramIndex}`;
    params.push(id);

    const query = `
      UPDATE orders 
      SET ${setClauses.join(", ")}
      ${whereClause}
      RETURNING *
    `;

    const result = await queryClient.query(query, params);

    if (!result.rows[0]) {
      return null; // Order not found
    }

    return result.rows[0];
  }
  /**
   * Delete an order by ID
   * Note: order_items will be automatically deleted due to ON DELETE CASCADE
   * @param id - Order ID to delete
   * @returns true if deleted, false if not found
   */
  static async delete(id: string): Promise<boolean> {
    const result = await pool.query("DELETE FROM orders WHERE id = $1", [id]);

    return (result.rowCount ?? 0) > 0;
  }
}
