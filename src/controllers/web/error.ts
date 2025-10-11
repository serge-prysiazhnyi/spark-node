import type { Response, Request } from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const get404Page = (_: Request, res: Response) => {
  res.status(404).render(path.join(__dirname, "../..", "views", "404.ejs"), {
    pageTitle: "Not Found",
    path: "/404",
  });
};
