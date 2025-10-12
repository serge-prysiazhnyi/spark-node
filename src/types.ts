export interface OrderData {
  user_id: string;
  product_id: string;
  quantity: number;
  total: number;
}

export interface ProductData {
  name: string;
  price: number;
  stock: number;
}

export interface ProductBody {
  name: string;
  price: string;
  stock: string;
}

export interface OrderBody {
  user_id: string;
  product_id: string;
  quantity: string;
}

export interface Order extends OrderBody {
  id: number;
}

export interface Product extends ProductBody {
  id: number;
}
