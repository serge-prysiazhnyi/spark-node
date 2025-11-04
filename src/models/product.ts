import pool from "../db/index.js";
import type {
  Product,
  ProductData,
  ProductFilterOptions,
} from "../types/products.js";

import type { PaginatedResponse } from "../types/shared.js";

export class ProductModel {
  /**
   * Get all products
   */
  static async findAll(
    options: ProductFilterOptions
  ): Promise<PaginatedResponse<Product[]>> {
    // extract query params
    const { page, limit, sort, order, search, minPrice, maxPrice, categoryId } =
      options;
    // count offset
    const offset = (page - 1) * limit;

    // define available sort options
    // move to constants
    const allowedSortColumns = [
      "id",
      "name",
      "price",
      "stock",
      "created_at",
      "category_id",
    ];
    const sortColumn = allowedSortColumns.includes(sort) ? sort : "id";

    // Build params array
    const params: (number | string)[] = [minPrice, maxPrice];

    // Build WHERE clause
    let whereClause = "products.price BETWEEN $1 and $2";

    if (search && search.trim()) {
      whereClause += ` AND (products.name ILIKE $${
        params.length + 1
      } OR products.description ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    if (categoryId) {
      whereClause += ` AND products.category_id = $${params.length + 1}`;
      params.push(categoryId);
    }

    // Add pagination params
    const limitParam = params.length + 1;
    const offsetParam = params.length + 2;

    try {
      // Get count
      // count is needed to count total
      const countQuery = `SELECT COUNT(*) as total FROM products WHERE ${whereClause}`;
      const countResult = await pool.query(countQuery, params);
      // total is needed for pagination
      const total = parseInt(countResult.rows[0].total);

      const productsQuery = `
      SELECT products.*, categories.name AS category FROM products
      LEFT JOIN categories ON products.category_id = categories.id
      WHERE ${whereClause}
      ORDER BY ${sortColumn} ${order}
      LIMIT $${limitParam} OFFSET $${offsetParam}
      `;

      const productsResult = await pool.query(productsQuery, [
        ...params,
        limit,
        offset,
      ]);

      return {
        data: productsResult.rows,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      };
    } catch (err) {
      throw new Error(`Database error: ${err}`);
    }
  }
  /**
   * Get a single product by ID
   */
  static async findById(id: string): Promise<Product | null> {
    const result = await pool.query(
      "SELECT products.*, categories.name AS category FROM products LEFT JOIN categories ON products.category_id = categories.id WHERE products.id=$1",
      [id]
    );

    return result.rows[0] || null;
  }
  /**
   * Create a new product
   */
  static async create(data: ProductData): Promise<Product> {
    const { name, price, stock, description, categoryId } = data;

    const query = `
      INSERT INTO products (name, price, category_id, stock, description) VALUES ($1, $2, $3, $4, $5) RETURNING *
    `;

    const result = await pool.query(query, [
      name,
      price,
      categoryId,
      stock,
      description,
    ]);

    return result.rows[0];
  }
  /**
   * Update a product by ID
   */
  static async update(id: string, data: ProductData): Promise<Product | null> {
    const { name, price, stock, description, categoryId } = data;

    const result = await pool.query(
      "UPDATE products SET name = $1, price = $2, category_id = $3, stock = $4, description = $5 WHERE id = $6 RETURNING *",
      [name, price, categoryId, stock, description, id]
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
