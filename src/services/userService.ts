import bcrypt from "bcrypt";

import { UserModel } from "../models/users.js";
import type { UserBody } from "../types/users.js";

const EMAIL_REGEXP = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const SALT_ROUNDS = 10;

export class UserService {
  /**
   * Get all users
   */
  static async getAllUsers() {
    return await UserModel.findAll();
  }

  /**
   * Get user by ID
   */
  static async getUserById(id: string) {
    return await UserModel.findById(id);
  }

  /**
   * Validate user input
   */
  static validateUserInput(data: UserBody, isUpdate?: boolean) {
    const errors: string[] = [];

    if (!isUpdate) {
      if (!data.name) errors.push("Name is required");
      if (!data.email) errors.push("Email is required");
      if (!data.password) errors.push("Password is required");
    }

    if (data.email && !EMAIL_REGEXP.test(data.email))
      errors.push("Email is not valid");

    if (data.password && data.password.length < MIN_PASSWORD_LENGTH) {
      errors.push(
        `Password must contain at least ${MIN_PASSWORD_LENGTH} characters`
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Hash password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Verify password against hash
   */
  static async verifyPassword(
    password: string,
    hash: string
  ): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Create a new user
   */
  static async createUser(data: UserBody) {
    // email must be unique
    const emailExistence = await UserModel.findByEmail(data.email);

    if (emailExistence) {
      throw new Error("User service create user: this email is alredy taken");
    }

    const password_hash = await this.hashPassword(data.password);

    const result = await UserModel.create({
      name: data.name,
      email: data.email,
      password_hash,
    });

    return result;
  }

  /**
   * Update user
   */
  static async updateUser(id: string, data: Partial<UserBody>) {
    const existingUser = await UserModel.findById(id);

    if (!existingUser) {
      throw new Error("User service create user: user not found");
    }

    if (data.email && data.email !== existingUser.email) {
      const emailTaken = await UserModel.emailExistsForOtherUser(
        data.email,
        id
      );
      if (emailTaken) throw new Error("Email is already taken");
    }

    const name = data.name ? data.name : existingUser.name;
    const email = data.email ?? existingUser.email;

    const password_hash = data.password
      ? await this.hashPassword(data.password)
      : existingUser.password_hash;

    const result = await UserModel.update(id, {
      name,
      email,
      password_hash,
    });

    return result;
  }

  /**
   * Delete user
   */
  static async deleteUser(id: string) {
    const deleted = await UserModel.delete(id);

    if (!deleted) {
      throw new Error("User not found");
    }
  }
}
