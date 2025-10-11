import express from "express";

import { getCart } from "../../controllers/web/cart.js";

const router = express.Router();

router.get("/", getCart);

export default router;
