import { Injectable } from '@nestjs/common';
import { CreateProductDto, UpdateProductDto } from '../dto/product.dto';
import type { ProductPagination } from '../domain/product.repository';
import { ProductCreatorService } from './product-creator.service';
import { ProductFinderService } from './product-finder.service';
import { ProductRemoverService } from './product-remover.service';
import { ProductUpdaterService } from './product-updater.service';

@Injectable()
export class ProductService {
  constructor(
    private readonly productFinderService: ProductFinderService,
    private readonly productCreatorService: ProductCreatorService,
    private readonly productUpdaterService: ProductUpdaterService,
    private readonly productRemoverService: ProductRemoverService,
  ) {}

  findAll(pagination: ProductPagination) {
    return this.productFinderService.findAll(pagination);
  }

  findById(id: string) {
    return this.productFinderService.findById(id);
  }

  async getStock(id: string) {
    const product = await this.productFinderService.findById(id);
    return {
      productId: product.id,
      quantity: product.quantity,
      updatedAt: product.updatedAt,
    };
  }

  async updateStock(id: string, quantity: number) {
    const product = await this.productUpdaterService.update(id, { quantity });
    return {
      productId: product.id,
      quantity: product.quantity,
      updatedAt: product.updatedAt,
    };
  }

  create(dto: CreateProductDto) {
    return this.productCreatorService.create(dto);
  }

  update(id: string, dto: UpdateProductDto) {
    return this.productUpdaterService.update(id, dto);
  }

  remove(id: string) {
    return this.productRemoverService.remove(id);
  }
}
