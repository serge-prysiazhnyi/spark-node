import express from "express";

import { getNewProduct, getProducts } from "../../controllers/web/products.js";

const router = express.Router();

router.get("/", getProducts);

router.get("/new", getNewProduct);

export default router;
