import express from "express";

import {
  getNewProduct,
  postNewProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/products.js";

const router = express.Router();

router.get("/", getProducts);

router.get("/new", getNewProduct);

router.get("/:id", getProduct);

router.post("/", postNewProduct);

router.patch("/:id", updateProduct);

router.delete("/:id", deleteProduct);

export default router;
