import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getHome = async (_: Request, res: Response) => {
  res.render(path.join(__dirname, "../..", "views", "index.ejs"), {
    path: "/",
    pageTitle: "home",
  });
};
