import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";

import type { ProductBody } from "../../types/products.js";
import type { ProductQuery } from "../../types/products.js";
import { ProductService } from "../../services/productService.js";
import { parseProductQuery } from "../../utils/queryParsers/products/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getProducts = async (
  req: Request<{}, {}, {}, ProductQuery>,
  res: Response
) => {
  const queryOptions = parseProductQuery(req.query);

  try {
    const products = await ProductService.getAllProducts(queryOptions);

    return res.render(
      path.join(__dirname, "../../views/shop/products-list.ejs"),
      {
        products: products.data,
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
    const categoryIdNum = parseInt(productBody.category_id);

    await ProductService.createProduct({
      name,
      price: priceNum,
      stock: stockNum,
      description,
      categoryId: categoryIdNum,
    });

    res.redirect("/products/new");
  } catch (err) {
    res.status(500).json({ message: "internal server error" });
  }
};
