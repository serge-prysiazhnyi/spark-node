import pool from "../db/index.js";
import type { UserData, User } from "../types/users.js";

export class UserModel {
  /**
   * Get all products
   */
  static async findAll(): Promise<User[]> {
    const result = await pool.query("SELECT * FROM users ORDER BY id");

    return result.rows;
  }

  /**
   * Get a user by ID
   */
  static async findById(id: string): Promise<User | null> {
    const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);

    return result.rows[0] || null;
  }

  /**
   * Get a user by email
   */
  static async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    return result.rows[0] || null;
  }

  /**
   * Check if an email is already taken
   */
  static async emailExistsForOtherUser(
    email: string,
    excludeUserId: string
  ): Promise<boolean> {
    const result = await pool.query(
      "SELECT 1 FROM users WHERE email = $1 id != $2",
      [email, excludeUserId]
    );

    return result.rows.length > 0;
  }

  /**
   * Create a new user
   */
  static async create(data: UserData): Promise<User> {
    const { name, email, password_hash } = data;

    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email, password_hash]
    );

    return result.rows[0];
  }

  /**
   * Update a user by ID
   */
  static async update(id: string, data: UserData): Promise<User> {
    const { name, email, password_hash } = data;

    const query = `
        UPDATE users SET name = $1, email = $2, password_hash = $3 WHERE id = $4 
        RETURNING id, name, email
    `;

    const result = await pool.query(query, [name, email, password_hash, id]);

    return result.rows[0];
  }

  /**
   * Delete a user by ID
   */
  static async delete(id: string) {
    const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);

    return (result.rowCount ?? 0) > 0;
  }
}
