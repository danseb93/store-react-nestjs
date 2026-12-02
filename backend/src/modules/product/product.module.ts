import { Module } from '@nestjs/common';
import { PrismaProductRepository } from './infrastructure/prisma/prisma-product.repository';
import { ProductController } from './product.controller';
import { ProductService } from './services/product.service';
import { ProductCreatorService } from './services/product-creator.service';
import { ProductFinderService } from './services/product-finder.service';
import { ProductRemoverService } from './services/product-remover.service';
import { ProductUpdaterService } from './services/product-updater.service';

@Module({
  controllers: [ProductController],
  providers: [
    ProductService,
    ProductFinderService,
    ProductCreatorService,
    ProductUpdaterService,
    ProductRemoverService,
    {
      provide: 'ProductRepository',
      useClass: PrismaProductRepository,
    },
  ],
})
export class ProductModule {}
