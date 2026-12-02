import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ProductRepository } from '../domain/product.repository';
import { CreateProductDto } from '../dto/product.dto';

@Injectable()
export class ProductCreatorService {
  private readonly logger = new Logger(ProductCreatorService.name);

  constructor(
    @Inject('ProductRepository')
    private readonly productRepo: ProductRepository,
  ) {}

  async create(dto: CreateProductDto) {
    this.logger.log(`Creating product: ${dto.name}`);

    return this.productRepo.create({
      id: randomUUID(),
      name: dto.name,
      description: dto.description,
      quantity: dto.quantity,
      price: dto.price,
      images: dto.images ?? [],
    });
  }
}
