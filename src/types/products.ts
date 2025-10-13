export interface ProductData {
  name: string;
  price: number;
  stock: number;
  description: string;
}

export interface ProductBody {
  name: string;
  price: string;
  stock: string;
  description: string;
}

export interface Product extends ProductBody {
  id: number;
}
