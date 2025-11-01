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
    const { page, limit, sort, order, userId, productId, minTotal, maxTotal } =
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

    if (productId) {
      whereClause += ` AND product_id=$${params.length + 1}`;

      params.push(productId);
    }

    const allowedSortColumns = [
      "id",
      "user_id",
      "product_id",
      "quantity",
      "total",
      "created_at",
    ];
    const sortColumn = allowedSortColumns.includes(sort) ? sort : "id";

    const limitParam = params.length + 1;
    const offsetParam = params.length + 2;

    try {
      // get total
      const countQuery = `SELECT COUNT(orders.id) as total FROM orders INNER JOIN users ON orders.user_id = users.id ${whereClause}`;
      const countResult = await pool.query(countQuery, params);
      const total = parseInt(countResult.rows[0].total);

      const ordersQuery = `
        SELECT 
          orders.id,
          orders.user_id,
          orders.product_id,
          orders.quantity,
          orders.total,
          orders.created_at,
          json_build_object(
            'id', users.id,
            'name', users.name,
            'email', users.email
          ) as user,
          json_build_object(
            'id', products.id,
            'name', products.name,
            'price', products.price
          ) as product
        FROM orders 
        INNER JOIN users ON orders.user_id = users.id 
        INNER JOIN products ON orders.product_id = products.id
        ${whereClause} 
        ORDER BY orders.${sortColumn} ${order} 
        LIMIT $${limitParam} OFFSET $${offsetParam}
      `;

      const ordersResult = await pool.query(ordersQuery, [
        ...params,
        limit,
        offset,
      ]);

      const data = ordersResult.rows.map((row) => ({
        id: row.id,
        user_id: row.user_id,
        product_id: row.product_id,
        quantity: row.quantity,
        total: row.total,
        created_at: row.created_at,
        user: row.user,
        product: row.product,
      }));

      return {
        data: data,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      };
    } catch (err) {
      throw new Error(`Database error: ${err}`);
    }
  }
  /**
   * Get a single order by ID
   */
  static async findById(id: string): Promise<Order> {
    const query = `
      SELECT
        orders.*,
        json_build_object(
          'id', users.id,
          'name', users.name,
          'email', users.email
        ) as user,
        json_build_object(
          'id', products.id,
          'name', products.name,
          'price', products.price
        ) as product
      FROM orders 
      INNER JOIN users ON orders.user_id = users.id 
      INNER JOIN products ON orders.product_id = products.id 
      WHERE orders.id=$1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;
  }
  /**
   * Create a new order
   */
  static async create(orderData: OrderData): Promise<Order> {
    const { user_id, product_id, quantity, total } = orderData;

    const query = `
    INSERT INTO orders (user_id, product_id, quantity, total) VALUES ($1, $2, $3, $4) RETURNING *
    `;

    const result = await pool.query(query, [
      user_id,
      product_id,
      quantity,
      total,
    ]);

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
