import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  CreateProductData,
  PaginatedProducts,
  ProductPagination,
  ProductRepository,
  UpdateProductData,
} from '../../domain/product.repository';
import { Product } from '../../domain/product.entity';

@Injectable()
export class PrismaProductRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    { page, limit }: ProductPagination,
  ): Promise<PaginatedProducts> {
    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count(),
    ]);

    return {
      products: products as Product[],
      total,
    };
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.prisma.product.findUnique({ where: { id } });

    return product ? product : null;
  }

  async create(data: CreateProductData): Promise<Product> {
    const product = await this.prisma.product.create({ data });

    return product;
  }

  async update(id: string, data: UpdateProductData): Promise<Product> {
    const product = await this.prisma.product.update({
      where: { id },
      data,
    });

    return product;
  }

  async delete(id: string): Promise<Product> {
    const product = await this.prisma.product.delete({ where: { id } });

    return product;
  }

}
