import type { OrderQuery, OrderFilterOptions } from "../../../types/orders.js";

export const parseOrderQuery = (query: OrderQuery): OrderFilterOptions => {
  const { page, limit, sort, order, product_id, user_id, maxTotal, minTotal } =
    query;

  const pageNum = Math.max(parseInt(page || "1"), 1);
  const limitNum = Math.min(100, parseInt(limit || "20"));
  const sortField = sort || "id";
  const sortOrder = (
    ["ASC", "DESC"].includes((order || "asc").toUpperCase())
      ? (order || "asc").toUpperCase()
      : "ASC"
  ) as "ASC" | "DESC";
  const minTotalNum = parseFloat(minTotal || "0");
  // refactor fallback value
  const maxTotalNum = parseFloat(maxTotal || "999999");

  const result: OrderFilterOptions = {
    page: pageNum,
    limit: limitNum,
    sort: sortField,
    order: sortOrder,
    maxTotal: maxTotalNum,
    minTotal: minTotalNum,
  };

  if (!!product_id && isNaN(parseInt(product_id))) {
    result.productId = parseInt(product_id);
  }

  if (!!user_id && isNaN(parseInt(user_id))) {
    result.userId = parseInt(user_id);
  }

  return result;
};
