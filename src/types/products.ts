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

export interface Product extends ProductBody {
  id: number;
}
