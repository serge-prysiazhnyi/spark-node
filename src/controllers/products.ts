import type { Response, Request } from "express";
import path from "path";
import { fileURLToPath } from "url";

import pool from "../db/index.js";
import type { ProductBody, Product } from "../types.js";

import { ProductModel } from "../models/product.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getProducts = async (_: Request, res: Response) => {
  try {
    const result = await ProductModel.findAll();

    return res.render(path.join(__dirname, "../views/products.ejs"), {
      products: result,
      pageTitle: "Products",
      path: "/products",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
};

export const getNewProduct = (_: Request, res: Response) => {
  res.render(path.join(__dirname, "../views/new-product.ejs"), {
    pageTitle: "add product",
    path: "products/new",
  });
};

export const getProduct = async (
  req: Request<{ id: string }, {}, {}>,
  res: Response<Product | { message: string }>
) => {
  const id = req.params.id;
  try {
    const result = await ProductModel.findById(id);

    if (!result) {
      return res.redirect("/404");
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "DB connection failed" });
  }
};

export const postNewProduct = async (
  req: Request<{}, {}, ProductBody>,
  res: Response
) => {
  const { name, price, stock } = req.body;

  if (!name || !price || !stock) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const priceNum = parseFloat(price);
  const stockNum = parseInt(stock);

  if (isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ message: "Price must be a positive number" });
  }

  if (isNaN(stockNum) || stockNum < 0) {
    return res.status(400).json({ message: "Stock must be a positive number" });
  }

  try {
    await ProductModel.create({
      name,
      price: priceNum,
      stock: stockNum,
    });

    res.redirect("/products/new");
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
};

export const updateProduct = async (
  req: Request<{ id: string }, {}, ProductBody>,
  res: Response<Product | { message: string }>
) => {
  const id = req.params.id;
  const { name, price, stock } = req.body;

  if (!name || !price || !stock) {
    return res.status(400).json({ message: "product validation error" });
  }

  const priceNum = parseFloat(price);
  const stockNum = parseInt(stock);

  if (isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ message: "Price must be positive" });
  }

  if (isNaN(stockNum) || stockNum < 0) {
    return res.status(400).json({ message: "Stock must be non-negative" });
  }

  try {
    const product = await ProductModel.update(id, {
      name,
      price: priceNum,
      stock: stockNum,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "DB connection failed" });
  }
};

export const deleteProduct = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const id = req.params.id;

  try {
    const deleted = await ProductModel.delete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
};
