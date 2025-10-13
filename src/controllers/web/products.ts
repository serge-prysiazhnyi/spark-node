import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";

import type { ProductBody } from "../../types/products.js";
import { ProductService } from "../../services/productService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getProducts = async (_: Request, res: Response) => {
  try {
    const products = await ProductService.getAllProducts();

    return res.render(
      path.join(__dirname, "../../views/shop/products-list.ejs"),
      {
        products,
        pageTitle: "Products",
        path: "/products",
      }
    );
  } catch (err) {
    console.error(err);
    res.status(500).render("error", { message: "Failed to load products" });
  }
};

export const getNewProduct = async (_: Request, res: Response) => {
  res.render(path.join(__dirname, "../../views/admin/new-product.ejs"), {
    pageTitle: "add product",
    path: "products/new",
  });
};

export const postNewProduct = async (
  req: Request<{}, {}, ProductBody>,
  res: Response
) => {
  const productBody = req.body;

  const validationResult = ProductService.validateProductInput(productBody);

  if (!validationResult.isValid) {
    validationResult.errors.forEach((err) => {
      console.error(err);
    });

    return res.status(400).json({ message: "product data validation error" });
  }

  try {
    const name = productBody.name;
    const priceNum = parseFloat(productBody.price);
    const stockNum = parseInt(productBody.stock);
    const description = productBody.description;

    await ProductService.createProduct({
      name,
      price: priceNum,
      stock: stockNum,
      description,
    });

    res.redirect("/products/new");
  } catch (err) {
    res.status(500).json({ message: "internal server error" });
  }
};
