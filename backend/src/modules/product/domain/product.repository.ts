import { Product } from './product.entity';

export type CreateProductData = Pick<
  Product,
  'id' | 'name' | 'description' | 'quantity' | 'price'
>;

export type UpdateProductData = Partial<
  Pick<Product, 'name' | 'description' | 'quantity' | 'price'>
>;

export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  create(data: CreateProductData): Promise<Product>;
  update(id: string, data: UpdateProductData): Promise<Product>;
  delete(id: string): Promise<Product>;
}
