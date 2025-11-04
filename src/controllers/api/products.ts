import type { Response, Request } from "express";

import type {
  ProductBody,
  Product,
  ProductQuery,
} from "../../types/products.js";
import { ProductService } from "../../services/productService.js";
import { handleServerError } from "../../utils/handleServerError/handleServerError.js";
import { parseProductQuery } from "../../utils/queryParsers/products/index.js";

export const getProducts = async (
  req: Request<{}, {}, {}, ProductQuery>,
  res: Response
) => {
  try {
    const queryOptions = parseProductQuery(req.query);

    const products = await ProductService.getAllProducts(queryOptions);

    return res.json(products);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const getProduct = async (
  req: Request<{ id: string }, {}, {}>,
  res: Response<Product | { message: string }>
) => {
  const id = req.params.id;
  try {
    const result = await ProductService.getProductById(id);

    if (!result) {
      return res.status(404).json({ message: "product not found" });
    }

    res.json(result);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const postNewProduct = async (
  req: Request<{}, {}, ProductBody>,
  res: Response
) => {
  const { name, price, stock, description, category_id } = req.body;

  const validateProductData = ProductService.validateProductInput({
    name,
    price,
    stock,
    description,
    category_id,
  });

  if (!validateProductData.isValid) {
    validateProductData.errors.forEach((err) => {
      console.error(err);

      return res.status(400).json({ message: "Product data validation error" });
    });
  }

  const priceNum = parseFloat(price);
  const stockNum = parseInt(stock);
  const categoryIdNum = parseInt(category_id);

  try {
    await ProductService.createProduct({
      name,
      price: priceNum,
      stock: stockNum,
      description,
      categoryId: categoryIdNum,
    });

    res.status(201).send();
  } catch (err) {
    handleServerError(res, err);
  }
};

export const updateProduct = async (
  req: Request<{ id: string }, {}, ProductBody>,
  res: Response<Product | { message: string }>
) => {
  const id = req.params.id;
  const { name, price, stock, description, category_id } = req.body;

  const validateProductData = ProductService.validateProductInput({
    name,
    price,
    stock,
    description,
    category_id,
  });

  if (!validateProductData.isValid) {
    validateProductData.errors.forEach((err) => {
      console.error(err);

      return res.status(400).json({ message: "Product data validation error" });
    });
  }

  const priceNum = parseFloat(price);
  const stockNum = parseInt(stock);
  const categoryIdNum = parseInt(category_id);

  try {
    const product = await ProductService.updateProduct({
      id,
      name,
      price: priceNum,
      stock: stockNum,
      description,
      categoryId: categoryIdNum,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.json(product);
  } catch (err) {
    handleServerError(res, err);
  }
};

export const deleteProduct = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  const id = req.params.id;

  try {
    const deleted = await ProductService.deleteProduct(id);

    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.status(204).send();
  } catch (err) {
    handleServerError(res, err);
  }
};
