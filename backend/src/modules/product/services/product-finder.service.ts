import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type {
  ProductPagination,
  ProductRepository,
} from '../domain/product.repository';

@Injectable()
export class ProductFinderService {
  private readonly logger = new Logger(ProductFinderService.name);

  constructor(
    @Inject('ProductRepository')
    private readonly productRepo: ProductRepository,
  ) {}

  async findAll(pagination: ProductPagination) {
    this.logger.log('Getting all products');
    return this.productRepo.findAll(pagination);
  }

  async findById(id: string) {
    this.logger.log(`Getting product with id: ${id}`);
    const product = await this.productRepo.findById(id);

    if (!product) {
      this.logger.warn(`Product not found with id: ${id}`);
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
