import express from "express";

import {
  postNewProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} from "../../../controllers/api/products.js";

const router = express.Router();

router.get("/", getProducts);

router.get("/:id", getProduct);

router.post("/", postNewProduct);

router.patch("/:id", updateProduct);

router.delete("/:id", deleteProduct);

export default router;
