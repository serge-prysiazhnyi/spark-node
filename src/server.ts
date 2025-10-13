import express, { type Request, type Response } from "express";

import productsAPIRouter from "./routes/api/v1/products.js";
import productsWebRouter from "./routes/web/products.routes.js";
import ordersAPIRouter from "./routes/api/v1/orders.js";
import cartWebRouter from "./routes/web/cart.routes.js";
import homeWebRouter from "./routes/web/home.routes.js";
import usersAPIRouter from "./routes/api/v1/users.js";

import { get404Page } from "./controllers/web/error.js";

import pool from "./db/index.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", "views");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use((req, res, next) => {
  // console.log("🚀 ~ middleware  ~");
  // console.log("🚀 ~ req.headers : ", req.headers);
  next();
});

app.use("/cart", cartWebRouter);
app.use("/products", productsWebRouter);

app.use("/api/v1/products", productsAPIRouter);
app.use("/api/v1/orders", ordersAPIRouter);
app.use("/api/v1/users", usersAPIRouter);

app.use("/", homeWebRouter);

app.get("/health", async (req: Request, res: Response) => {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT NOW()");
    client.release();

    res.json({ status: "healthy", time: result.rows[0].now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

app.use(get404Page);

app.listen(PORT, () => {
  console.log(`Server running on PORT:${PORT}`);
});
