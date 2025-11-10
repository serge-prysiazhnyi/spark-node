import type { PoolClient } from "pg";

import { OrderModel } from "../models/orders.js";
import { ProductService } from "./productService.js";
import type {
  OrderBody,
  OrderFilterOptions,
  OrderData,
  OrderUpdateBody,
  Order,
} from "../types/orders.js";
import type { OrderItemBody, OrderItemData } from "../types/orderItems.js";
import { OrderItemsModel } from "../models/orderItems.js";
import pool from "../db/index.js";

export class OrderService {
  static async getAllOrders(options: OrderFilterOptions) {
    return await OrderModel.findAll(options);
  }

  static async getOrderById(id: string) {
    return await OrderModel.findById(id);
  }

  /**
   * Validate order input from request
   * This validates the structure and basic business rules
   * @param data - Order body from request
   * @returns Validation result with errors
   */
  static validateOrderInput(data: OrderBody) {
    const errors: string[] = [];

    // Required: user_id
    if (!data.user_id) {
      errors.push("User ID is required");
    }

    // Must have either items OR cart_id
    if (!data.items && !data.cart_id) {
      errors.push("Either items array or cart_id is required");
    }

    // If items provided, validate structure
    if (data.items) {
      if (!Array.isArray(data.items) || data.items.length === 0) {
        errors.push("Items must be a non-empty array");
      } else {
        // Validate each item structure (detailed validation in validateOrderItems)
        data.items.forEach((item, index) => {
          if (!item.product_id) {
            errors.push(`Item ${index + 1}: Product ID is required`);
          }
          if (!item.quantity) {
            errors.push(`Item ${index + 1}: Quantity is required`);
          }
        });
      }
    }

    // Validate tax override (if provided)
    if (data.tax !== undefined) {
      const taxNum = parseFloat(data.tax);
      if (isNaN(taxNum) || taxNum < 0) {
        errors.push("Tax must be a non-negative number");
      }
    }

    // Validate shipping override (if provided)
    if (data.shipping !== undefined) {
      const shippingNum = parseFloat(data.shipping);
      if (isNaN(shippingNum) || shippingNum < 0) {
        errors.push("Shipping must be a non-negative number");
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Calculate subtotal from order items
   * Fetches products and calculates prices
   * @param items - Array of order items
   * @returns Object with items data and subtotal
   */
  private static async calculateSubtotal(
    items: OrderItemBody[]
  ): Promise<{ items: OrderItemData[]; subtotal: number }> {
    let subtotal = 0;
    let orderItems: OrderItemData[] = [];

    for (const item of items) {
      const product = await ProductService.getProductById(item.product_id);

      if (!product) {
        throw new Error(`Product with ID ${item.product_id} not found`);
      }

      const quantity = parseInt(item.quantity);
      const price = parseFloat(product.price);
      const itemSubtotal = quantity * price;

      orderItems.push({
        order_id: 0,
        product_id: parseInt(item.product_id),
        quantity: quantity,
        price: price,
        subtotal: itemSubtotal,
      });

      subtotal += itemSubtotal;
    }

    return {
      items: orderItems,
      subtotal: Number(subtotal.toFixed(2)),
    };
  }

  /**
   * Calculate tax amount
   * @param subtotal - Order subtotal
   * @param taxRate - Tax rate (default 0.1 = 10%)
   * @returns Tax amount
   */
  private static calculateTax(subtotal: number, taxRate: number = 0.1) {
    return Number((subtotal * taxRate).toFixed(2));
  }

  /**
   * Calculate shipping cost
   * @param subtotal - Order subtotal
   * @param shippingRate - Optional shipping rate override
   * @returns Shipping amount
   */
  private static calculateShipping(subtotal: number, shippingRate?: number) {
    if (shippingRate !== undefined) {
      return Number(shippingRate.toFixed(2));
    }

    // Default logic: free shipping over $50, otherwise $5.99
    if (subtotal >= 50) {
      return 0;
    }
    return 5.99;
  }

  /**
   * Validate stock availability for all items
   * @param items - Array of order items
   * @throws Error if any product is out of stock
   */
  private static async validateStock(items: OrderItemBody[]) {
    for (const item of items) {
      const product = await ProductService.getProductById(item.product_id);

      if (!product) {
        throw new Error(`Product with ID ${item.product_id} not found`);
      }

      const quantity = parseInt(item.quantity);
      const stock =
        typeof product.stock === "number"
          ? product.stock
          : parseInt(String(product.stock));

      if (stock < quantity) {
        throw new Error(
          `Insufficient stock for product "${product.name}". Available: ${stock}, Requested: ${quantity}`
        );
      }
    }
  }

  /**
   * Create order items in database
   * @param items - Array of order item data
   * @param orderId - Order ID
   * @param client - Database client for transaction
   */
  private static async createOrderItems(
    items: OrderItemData[],
    orderId: number,
    client: PoolClient
  ) {
    for (const item of items) {
      await OrderItemsModel.create(
        {
          ...item,
          order_id: orderId,
        },
        client
      );
    }
  }

  /**
   * Update product stock after order creation
   * @param items - Array of order items
   * @param client - Database client for transaction
   */
  private static async updateProductStock(
    items: { product_id: number; quantity: number }[],
    client: PoolClient
  ) {
    for (const item of items) {
      await client.query(
        `
          UPDATE products SET stock = stock - $1 WHERE is = $2
        `,
        [item.quantity, item.product_id]
      );
    }
  }

  /**
   * Create a new order with items
   * @param data - Order body from request
   * @returns Created order with items
   */
  static async createNewOrder(data: OrderBody) {
    // Step 1: Validate input structure
    const validation = this.validateOrderInput(data);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
    }

    // Step 2: Get items (from request or cart - cart TODO for future)
    if (!data.items) {
      // TODO: Implement cart-to-items conversion when cart service is ready
      throw new Error(
        "Items are required. Cart conversion not yet implemented."
      );
    }

    // Step 3: Validate items structure
    const itemsValidation = this.validateOrderItems(data.items);
    if (!itemsValidation.isValid) {
      throw new Error(
        `Items validation failed: ${itemsValidation.errors.join(", ")}`
      );
    }

    // Step 4: Validate stock availability
    await this.validateStock(data.items);

    // Step 5: Calculate subtotal from items
    const { items: orderItemsData, subtotal } = await this.calculateSubtotal(
      data.items
    );

    // Step 6: Calculate tax and shipping
    const tax =
      data.tax !== undefined
        ? parseFloat(data.tax)
        : this.calculateTax(subtotal);

    const shipping =
      data.shipping !== undefined
        ? parseFloat(data.shipping)
        : this.calculateShipping(subtotal);

    // Step 7: Calculate total
    const total = Number((subtotal + tax + shipping).toFixed(2));

    // Step 8: Create order and items in a transaction
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Create order
      const orderData: OrderData = {
        user_id: data.user_id,
        subtotal,
        tax,
        shipping,
        total,
        status: "pending",
      };

      const order = await OrderModel.create(orderData, client);

      // Create order items
      await this.createOrderItems(orderItemsData, order.id, client);

      // Update product stock
      await this.updateProductStock(
        orderItemsData.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
        client
      );

      // TODO: Clear cart if order was created from cart
      // if (data.cart_id) {
      //   await CartService.clearCart(data.cart_id, client);
      // }

      await client.query("COMMIT");

      // Fetch complete order with items
      const completeOrder = await OrderModel.findById(order.id.toString());

      return completeOrder;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  /**
   * Validate order update input
   * @param data - Order update body from request
   * @returns Validation result with errors
   */
  static validateOrderUpdateInput(data: OrderUpdateBody): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (data.status !== undefined) {
      // ToDo move this to constants, maybe convert to enum
      const allowedStatuses = [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (allowedStatuses.includes(data.status)) {
        errors.push(`Status must be one of: ${allowedStatuses.join(", ")}`);
      }
    }

    // Validate tax override if provided
    if (data.tax !== undefined) {
      const taxNum = parseFloat(data.tax);
      if (isNaN(taxNum) || taxNum < 0) {
        errors.push("Tax must be a non-negative number");
      }
    }

    // Validate shipping override if provided
    if (data.shipping !== undefined) {
      const shippingNum = parseFloat(data.shipping);
      if (isNaN(shippingNum) || shippingNum < 0) {
        errors.push("Shipping must be a non-negative number");
      }
    }

    // Check if at least one field is provided
    if (
      data.status === undefined &&
      data.tax === undefined &&
      data.shipping === undefined
    ) {
      errors.push("At least one field must be provided for update");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Update an order (partial update)
   * Note: Orders are typically immutable - only status updates are common
   * @param id - Order ID to update
   * @param data - Partial order data to update
   * @returns Updated order
   */
  static async updateOrder(
    id: string,
    data: OrderUpdateBody
  ): Promise<Order | null> {
    // Step 1: Validate input
    const validation = this.validateOrderUpdateInput(data);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
    }

    // Step 2: Check if order exists
    const existingOrder = await OrderModel.findById(id);
    if (!existingOrder) {
      throw new Error("Order not found");
    }

    // Step 3: Build update data
    const updateData: Partial<OrderData> = {};

    if (data.status !== undefined) {
      updateData.status = data.status;
    }

    if (data.tax !== undefined) {
      const tax = parseFloat(data.tax);
      updateData.tax = tax;

      // Recalculate total if tax changed
      const subtotal = existingOrder.subtotal;
      const shipping = updateData.shipping ?? existingOrder.shipping;
      updateData.total = Number((subtotal + tax + shipping).toFixed(2));
    }

    if (data.shipping !== undefined) {
      const shipping = parseFloat(data.shipping);
      updateData.shipping = shipping;

      // Recalculate total if shipping changed
      const subtotal = existingOrder.subtotal;
      const tax = updateData.tax ?? existingOrder.tax;
      updateData.total = Number((subtotal + tax + shipping).toFixed(2));
    }

    // Step 4: Update order
    const result = await OrderModel.update(id, updateData);

    return result;
  }

  static async deleteOrder(id: string) {
    const checkOrderExistence = await OrderModel.findById(id);

    if (!checkOrderExistence) {
      throw new Error("Update order service: order not found");
    }

    await OrderModel.delete(id);
  }

  /**
   * Validate order items with business logic
   * This validates items structure, quantities, and business rules
   * @param items - Array of order items from request
   * @returns Validation result with errors
   */
  static validateOrderItems(items: Array<OrderItemBody>): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!Array.isArray(items) || items.length === 0) {
      errors.push("Items must be a non-empty array");
      return { isValid: false, errors };
    }

    // Validate each item
    items.forEach((item, index) => {
      const itemNum = index + 1;

      // Validate product_id
      if (!item.product_id || typeof item.product_id !== "string") {
        errors.push(
          `Item ${itemNum}: Product ID is required and must be a string`
        );
      }

      // Validate quantity
      if (!item.quantity) {
        errors.push(`Item ${itemNum}: Quantity is required`);
      } else {
        const quantity = parseInt(item.quantity);
        if (isNaN(quantity) || quantity <= 0) {
          errors.push(`Item ${itemNum}: Quantity must be a positive number`);
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
