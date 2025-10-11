import type { Response, Request } from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getCart = (_: Request, res: Response) => {
  res.render(path.join(__dirname, "../../views/shop/cart.ejs"), {
    pageTitle: "Cart",
    path: "/cart",
  });
};
