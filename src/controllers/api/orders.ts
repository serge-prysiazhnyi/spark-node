import type { Request, Response } from "express";

import type {
  Order,
  OrderBody,
  OrderQuery,
  OrderUpdateBody,
} from "../../types/orders.js";

import { OrderService } from "../../services/orderService.js";

import { handleServerError } from "../../utils/handleServerError/handleServerError.js";

import { parseOrderQuery } from "../../utils/queryParsers/orders/index.js";

export const getOrders = async (
  req: Request<{}, {}, OrderQuery>,
  res: Response
) => {
  const orderOptions = parseOrderQuery(req.query);

  try {
    const result = await OrderService.getAllOrders(orderOptions);

    return res.json(result);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const getOrderById = async (
  req: Request<{ id: string }>,
  res: Response<Order | { message: string }>
) => {
  const id = req.params.id;

  try {
    const order = await OrderService.getOrderById(id);

    if (!order) {
      return res.status(404).json({ message: "order not found" });
    }

    res.json(order);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const createNewOrder = async (
  req: Request<{}, {}, OrderBody>,
  res: Response<Order | { message: string }>
) => {
  const { user_id, items, tax, shipping } = req.body;

  const validationResult = OrderService.validateOrderInput({
    user_id,
    items,
    tax,
    shipping,
  });

  if (!validationResult.isValid) {
    validationResult.errors.forEach((err) => {
      console.error(err);
    });

    return res.status(400).json({
      message: "Invalid order data",
    });
  }

  try {
    const result = await OrderService.createNewOrder({
      user_id,
      items,
      tax,
      shipping,
    });

    if (!result) {
      return res.status(404).json({ message: "Error while creating an order" });
    }

    res.status(201).json(result);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const updateOrderById = async (
  req: Request<{ id: string }, {}, OrderUpdateBody>,
  res: Response<Order | { message: string }>
) => {
  const id = req.params.id;
  const { status, tax, shipping } = req.body;

  const validationResult = OrderService.validateOrderUpdateInput({
    status,
    tax,
    shipping,
  });

  if (!validationResult.isValid) {
    return res.status(400).json({
      message: "Invalid order data",
    });
  }

  try {
    const result = await OrderService.updateOrder(id, {
      status,
      tax,
      shipping,
    });

    if (!result) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(result);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const deleteOrderById = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const id = req.params.id;

  try {
    await OrderService.deleteOrder(id);

    return res.status(204).send();
  } catch (err) {
    handleServerError(res, err);
  }
};
