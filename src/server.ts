import express, { type Request, type Response } from "express";
import path from "path";
import { fileURLToPath } from "url";

import adminRouter from "./routes/admin.js";
import productsRouter from "./routes/products.js";
import ordersRouter from "./routes/orders.js";
import cartRouter from "./routes/cart.js";

import { get404Page } from "./controllers/error.js";

import pool from "./db/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

app.use("/admin", adminRouter);
app.use("/products", productsRouter);
app.use("/orders", ordersRouter);
app.use("/cart", cartRouter);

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

app.get("/", async (_: Request, res: Response) => {
  res.render(path.join(__dirname, "views", "index.ejs"), {
    path: "/",
    pageTitle: "home",
  });
});

app.use(get404Page);

app.listen(PORT, () => {
  console.log(`Server running on PORT:${PORT}`);
});
