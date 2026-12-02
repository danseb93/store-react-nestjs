import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { ProductRepository } from '../domain/product.repository';

@Injectable()
export class ProductRemoverService {
  private readonly logger = new Logger(ProductRemoverService.name);

  constructor(
    @Inject('ProductRepository')
    private readonly productRepo: ProductRepository,
  ) {}

  async remove(id: string): Promise<{ message: string }> {
    this.logger.log(`Deleting product with id: ${id}`);
    const product = await this.productRepo.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    await this.productRepo.delete(id);

    return { message: 'Product deleted successfully' };
  }
}
