import express from "express";

import {
  getNewProduct,
  getProducts,
  postNewProduct,
} from "../../controllers/web/products.js";

const router = express.Router();

router.get("/", getProducts);

router.post("/", postNewProduct);

router.get("/new", getNewProduct);

export default router;
