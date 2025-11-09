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
    const { page, limit, sort, order, userId, minTotal, maxTotal } =
      options;

    const offset = limit * (page - 1);

    let whereClause = `
    WHERE total BETWEEN $1 and $2
    `;

    const params = [minTotal, maxTotal];

    if (userId) {
      whereClause += ` AND user_id=$${params.length + 1}`;

      params.push(userId);
    }

    const allowedSortColumns = [
      "id",
      "user_id",
      "total",
      "created_at",
    ];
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
   * @returns Created order
   */
  static async create(orderData: OrderData): Promise<Order> {
    const { user_id, subtotal, tax, shipping, total, status } = orderData;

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
      tax ?? 0,        // Use 0 if not provided (matches DB default)
      shipping ?? 0,    // Use 0 if not provided (matches DB default)
      total,
      status ?? "pending",  // Use 'pending' if not provided (matches DB default)
    ];

    const result = await pool.query(query, params);

    if (!result.rows[0]) {
      throw new Error("Failed to create order: no data returned");
    }

    return result.rows[0];
  }
  /**
   * Update a order by ID
   */
  static async update(id: string, orderData: OrderData): Promise<Order> {
    const { user_id, product_id, quantity, total } = orderData;

    const query = `
        UPDATE orders SET user_id = $1, product_id = $2, quantity = $3, total = $4 WHERE id=$5 
        RETURNING *
    `;

    const result = await pool.query(query, [
      user_id,
      product_id,
      quantity,
      total,
      id,
    ]);

    return result.rows[0];
  }
  /**
   * Delete a order by ID
   */
  static async delete(id: string) {
    const product = await pool.query("SELECT id FROM orders WHERE id=$1", [id]);

    if (!product) {
      throw new Error("delete order: order not found");
    }

    await pool.query("DELETE FROM orders WHERE id=$1", [id]);
  }
}
