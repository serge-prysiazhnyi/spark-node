import { OrderModel } from "../models/orders.js";
import { ProductService } from "./productService.js";
import type { OrderBody, OrderFilterOptions } from "../types/orders.js";

export class OrderService {
  static async getAllOrders(options: OrderFilterOptions) {
    return await OrderModel.findAll(options);
  }

  static async getOrderById(id: string) {
    return await OrderModel.findById(id);
  }

  static validateOrderInput(data: OrderBody) {
    const errors: string[] = [];

    if (!data.product_id) errors.push("Product ID is required");
    if (!data.user_id) errors.push("User ID is required");
    if (!data.quantity) errors.push("Quantity is required");

    const quantity = parseInt(data.quantity);

    if (isNaN(quantity) || quantity < 0) errors.push("Invalid quantity");

    return {
      isValid: errors.length === 0,
      errors,
      data: { product_id: data.product_id, user_id: data.user_id, quantity },
    };
  }

  static async createNewOrder(data: OrderBody) {
    const quantity = parseInt(data.quantity);

    if (quantity < 0) throw new Error("Price must be positive");

    const product = await ProductService.getProductById(data.product_id);

    if (!product) {
      throw new Error("Update order service: product not found");
    }

    const total = quantity * parseFloat(product.price);

    const result = await OrderModel.create({
      quantity,
      user_id: data.user_id,
      product_id: data.product_id,
      total,
    });

    return result;
  }

  static async updateOrder(id: string, data: OrderBody) {
    const quantity = parseInt(data.quantity);

    if (quantity < 0) throw new Error("Price must be positive");

    const checkOrderExistence = await OrderModel.findById(id);

    if (!checkOrderExistence) {
      throw new Error("Update order service: order not found");
    }

    const product = await ProductService.getProductById(data.product_id);

    if (!product) {
      throw new Error("Update order service: product not found");
    }

    const total = quantity * parseFloat(product.price);

    const result = await OrderModel.update(id, {
      product_id: data.product_id,
      user_id: data.user_id,
      total,
      quantity,
    });

    return result;
  }

  static async deleteOrder(id: string) {
    const checkOrderExistence = await OrderModel.findById(id);

    if (!checkOrderExistence) {
      throw new Error("Update order service: order not found");
    }

    await OrderModel.delete(id);
  }
}
