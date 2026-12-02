import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { ProductRepository } from '../domain/product.repository';
import { UpdateProductDto } from '../dto/product.dto';

@Injectable()
export class ProductUpdaterService {
  private readonly logger = new Logger(ProductUpdaterService.name);

  constructor(
    @Inject('ProductRepository')
    private readonly productRepo: ProductRepository,
  ) {}

  async update(id: string, dto: UpdateProductDto) {
    this.logger.log(`Updating product with id: ${id}`);
    const existingProduct = await this.productRepo.findById(id);

    if (!existingProduct) {
      throw new NotFoundException('Product not found');
    }

    return this.productRepo.update(id, dto);
  }
}
