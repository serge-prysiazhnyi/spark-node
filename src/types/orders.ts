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
}
