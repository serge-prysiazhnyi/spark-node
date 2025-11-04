import { ProductModel } from "../models/product.js";
import type {
  ProductData,
  ProductBody,
  ProductFilterOptions,
} from "../types/products.js";

export class ProductService {
  static async getAllProducts(options: ProductFilterOptions) {
    return await ProductModel.findAll(options);
  }

  static async getProductById(id: string) {
    return await ProductModel.findById(id);
  }

  static validateProductInput(data: ProductBody) {
    const errors: string[] = [];

    if (!data.name) errors.push("Name is required");
    if (!data.price) errors.push("Price is required");
    if (!data.stock) errors.push("Stock is required");
    if (!data.description) errors.push("Stock is required");
    if (!data.category_id || isNaN(parseInt(data.category_id ?? "")))
      errors.push("Category ID is required");

    const price = parseFloat(data.price);
    if (isNaN(price) || price < 0) errors.push("Invalid price");

    const stock = parseInt(data.stock);
    if (isNaN(stock) || stock < 0) errors.push("Invalid stock");

    return {
      isValid: errors.length === 0,
      errors,
      data: { name: data.name, price, stock, description: data.description },
    };
  }

  static async createProduct(data: ProductData) {
    // Business validationype
    if (data.price < 0) throw new Error("Price must be positive");
    if (data.stock < 0) throw new Error("Stock must be non-negative");

    return await ProductModel.create(data);
  }

  static async updateProduct(data: ProductData & { id: string }) {
    const { name, price, stock, description, id, categoryId } = data;

    if (data.price < 0) throw new Error("Price must be positive");
    if (data.stock < 0) throw new Error("Stock must be non-negative");

    return await ProductModel.update(id, {
      name,
      price,
      stock,
      description,
      categoryId,
    });
  }

  static async deleteProduct(id: string) {
    return await ProductModel.delete(id);
  }
}
