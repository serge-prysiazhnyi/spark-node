export interface OrderData {
  user_id: string;
  product_id: string;
  quantity: number;
  total: number;
}

export interface OrderBody {
  user_id: string;
  product_id: string;
  quantity: string;
}

export interface Order extends OrderBody {
  id: number;
  user: {
    id: number;
    name: string;
    email: string;
  };
  product: {
    id: number;
    name: string;
    email: string;
  };
}

export type OrderQuery = {
  page?: string;
  limit?: string;
  sort?: string;
  order?: "asc" | "desc";
  user_id?: string;
  product_id?: string;
  minTotal?: string;
  maxTotal?: string;
};

export interface OrderFilterOptions {
  page: number;
  limit: number;
  sort: string;
  order: "ASC" | "DESC";
  userId?: number;
  productId?: number;
  minTotal: number;
  maxTotal: number;
}
