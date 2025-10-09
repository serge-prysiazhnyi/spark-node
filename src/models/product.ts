import pool from "../db/index.js";
import type { Product, ProductBody } from "../types.js";

export class ProductModel {
  /**
   * Get all products
   */
  static async findAll(): Promise<Product[]> {
    const result = await pool.query("SELECT * FROM products");

    return result.rows;
  }
  /**
   * Get a single product by ID
   */
  static async findById(id: string): Promise<Product | null> {
    const result = await pool.query("SELECT * FROM products WHERE id=$1", [id]);

    return result.rows[0] || null;
  }
  /**
   * Create a new product
   */
  static async create(data: {
    name: string;
    price: number;
    stock: number;
  }): Promise<Product> {
    const { name, price, stock } = data;

    const query = `
    INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *
    `;

    const result = await pool.query(query, [name, price, stock]);

    return result.rows[0];
  }
  /**
   * Update a product by ID
   */
  static async update(
    id: string,
    data: { name: string; price: number; stock: number }
  ): Promise<Product | null> {
    const { name, price, stock } = data;

    const result = await pool.query(
      "UPDATE products SET name = $1, price = $2, stock = $3 WHERE id = $4 RETURNING *",
      [id, name, price, stock]
    );

    return result.rows[0] || null;
  }
  /**
   * Delete a product by ID
   */
  static async delete(id: string): Promise<boolean> {
    const result = await pool.query("DELETE FROM products WHERE id = $1", [id]);

    return (result.rowCount ?? 0) > 0;
  }
}
