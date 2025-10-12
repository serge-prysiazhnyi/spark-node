import pool from "../db/index.js";
import type { OrderData, Order } from "../types/orders.js";

export class OrderModel {
  /**
   * Get all orders
   */
  static async findAll(): Promise<Order[]> {
    const result = await pool.query("SELECT * FROM orders");

    return result.rows;
  }
  /**
   * Get a single order by ID
   */
  static async findById(id: string): Promise<Order> {
    const result = await pool.query("SELECT * FROM orders WHERE id=$1", [id]);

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
