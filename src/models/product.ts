import pool from "../db/index.js";
import type { Product, ProductData } from "../types/products.js";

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
  static async create(data: ProductData): Promise<Product> {
    const { name, price, stock, description } = data;

    const query = `
    INSERT INTO products (name, price, stock, description) VALUES ($1, $2, $3, $4) RETURNING *
    `;

    const result = await pool.query(query, [name, price, stock, description]);

    return result.rows[0];
  }
  /**
   * Update a product by ID
   */
  static async update(id: string, data: ProductData): Promise<Product | null> {
    const { name, price, stock, description } = data;

    const result = await pool.query(
      "UPDATE products SET name = $1, price = $2, stock = $3, description = $4 WHERE id = $5 RETURNING *",
      [name, price, stock, description, id]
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
