import { Product } from './product.entity';

export type CreateProductData = Pick<
  Product,
  'id' | 'name' | 'description' | 'quantity' | 'price'
> &
  Partial<Pick<Product, 'images'>>;

export type UpdateProductData = Partial<
  Pick<Product, 'name' | 'description' | 'quantity' | 'price' | 'images'>
>;

export interface ProductPagination {
  page: number;
  limit: number;
  name?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface PaginatedProducts {
  products: Product[];
  total: number;
}

export interface ProductRepository {
  findAll(pagination: ProductPagination): Promise<PaginatedProducts>;
  findById(id: string): Promise<Product | null>;
  create(data: CreateProductData): Promise<Product>;
  update(id: string, data: UpdateProductData): Promise<Product>;
  delete(id: string): Promise<Product>;
}
