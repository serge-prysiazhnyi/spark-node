import type {
  ProductQuery,
  ProductFilterOptions,
} from "../../../types/products.js";

export const parseProductQuery = (
  query: ProductQuery
): ProductFilterOptions => {
  const { page, limit, sort, order, search, minPrice, maxPrice, category_id } =
    query;

  // Validate and parse query params
  const pageNum = Math.max(parseInt(page || "1"), 1);
  const limitNum = Math.min(100, parseInt(limit || "20"));
  const sortField = sort || "id";
  const sortOrder = (
    ["ASC", "DESC"].includes((order || "asc").toUpperCase())
      ? (order || "asc").toUpperCase()
      : "ASC"
  ) as "ASC" | "DESC";
  const minPriceNum = parseFloat(minPrice || "0");
  // refactor fallback value
  const maxPriceNum = parseFloat(maxPrice || "999999");
  const searchStr = search?.trim() ?? "";

  const result: ProductFilterOptions = {
    page: pageNum,
    limit: limitNum,
    sort: sortField,
    order: sortOrder,
    search: searchStr,
    minPrice: minPriceNum,
    maxPrice: maxPriceNum,
  };

  if (category_id && !isNaN(parseInt(category_id))) {
    result.categoryId = parseInt(category_id);
  }

  return result;
};
