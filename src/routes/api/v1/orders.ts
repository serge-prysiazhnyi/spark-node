import express from "express";

import {
  getOrders,
  getOrderById,
  createNewOrder,
  updateOrderById,
  deleteOrderById,
} from "../../../controllers/api/orders.js";

const router = express.Router();

router.get("/", getOrders);

router.get("/:id", getOrderById);

router.post("/", createNewOrder);

router.patch("/:id", updateOrderById);

router.delete("/:id", deleteOrderById);

export default router;
