import express from "express";

import { getHome } from "../../controllers/web/home.js";

const router = express.Router();

router.get("/", getHome);

export default router;
