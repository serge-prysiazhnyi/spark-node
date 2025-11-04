export interface ProductData {
  name: string;
  price: number;
  stock: number;
  description: string;
  categoryId: number;
}

export interface ProductBody {
  name: string;
  price: string;
  stock: string;
  description: string;
  category_id: string;
}

export interface Product extends ProductBody {
  id: number;
}

export interface ProductQuery {
  page?: string;
  limit?: string;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  category_id?: string;
}

export interface ProductFilterOptions {
  page: number;
  limit: number;
  sort: string;
  order: "ASC" | "DESC";
  search?: string;
  minPrice: number;
  maxPrice: number;
  categoryId?: number;
}
