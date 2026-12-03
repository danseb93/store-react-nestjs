import { NotFoundException } from '@nestjs/common';
import type { ProductRepository } from '../domain/product.repository';
import { ProductCreatorService } from './product-creator.service';
import { ProductFinderService } from './product-finder.service';
import { ProductRemoverService } from './product-remover.service';
import { ProductService } from './product.service';
import { ProductUpdaterService } from './product-updater.service';

const product = {
  id: 'product-1',
  name: 'Desk lamp',
  description: 'Adjustable lamp',
  quantity: 5,
  price: 25,
  images: ['https://example.test/lamp.png'],
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-02T00:00:00.000Z'),
};

describe('Product services', () => {
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(() => {
    repository = {
      findAll: jest.fn().mockResolvedValue({ products: [product], total: 1 }),
      findById: jest.fn().mockResolvedValue(product),
      create: jest.fn().mockResolvedValue(product),
      update: jest.fn().mockResolvedValue(product),
      delete: jest.fn().mockResolvedValue(product),
    };
  });

  it('creates a product with a generated ID and defaults missing images', async () => {
    const creator = new ProductCreatorService(repository);

    await creator.create({
      name: 'Desk lamp',
      description: 'Adjustable lamp',
      quantity: 5,
      price: 25,
    });

    expect(repository.create.mock.calls[0]?.[0]).toEqual({
      id: expect.any(String),
      name: 'Desk lamp',
      description: 'Adjustable lamp',
      quantity: 5,
      price: 25,
      images: [],
    });
  });

  it('lists products and finds an existing product by ID', async () => {
    const finder = new ProductFinderService(repository);
    const pagination = { page: 1, limit: 10, name: 'lamp' };

    await expect(finder.findAll(pagination)).resolves.toEqual({
      products: [product],
      total: 1,
    });
    await expect(finder.findById('product-1')).resolves.toEqual(product);
    expect(repository.findAll.mock.calls[0]?.[0]).toBe(pagination);
    expect(repository.findById.mock.calls[0]?.[0]).toBe('product-1');
  });

  it('returns not found when lookup, update, or removal targets a missing product', async () => {
    repository.findById.mockResolvedValue(null);
    const finder = new ProductFinderService(repository);
    const updater = new ProductUpdaterService(repository);
    const remover = new ProductRemoverService(repository);

    await expect(finder.findById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(
      updater.update('missing', { name: 'Updated' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(remover.remove('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(repository.update.mock.calls).toHaveLength(0);
    expect(repository.delete.mock.calls).toHaveLength(0);
  });

  it('updates and removes an existing product', async () => {
    const updater = new ProductUpdaterService(repository);
    const remover = new ProductRemoverService(repository);

    await expect(
      updater.update('product-1', { quantity: 8 }),
    ).resolves.toEqual(product);
    await expect(remover.remove('product-1')).resolves.toEqual({
      message: 'Product deleted successfully',
    });
    expect(repository.update.mock.calls[0]).toEqual([
      'product-1',
      { quantity: 8 },
    ]);
    expect(repository.delete.mock.calls[0]?.[0]).toBe('product-1');
  });

  it('exposes catalog and stock operations through ProductService', async () => {
    const service = new ProductService(
      new ProductFinderService(repository),
      new ProductCreatorService(repository),
      new ProductUpdaterService(repository),
      new ProductRemoverService(repository),
    );

    await expect(service.findAll({ page: 1, limit: 10 })).resolves.toEqual({
      products: [product],
      total: 1,
    });
    await expect(service.findById('product-1')).resolves.toEqual(product);
    await expect(service.getStock('product-1')).resolves.toEqual({
      productId: product.id,
      quantity: product.quantity,
      updatedAt: product.updatedAt,
    });
    await expect(service.updateStock('product-1', 2)).resolves.toEqual({
      productId: product.id,
      quantity: product.quantity,
      updatedAt: product.updatedAt,
    });
    await expect(
      service.create({
        name: 'Desk lamp',
        description: 'Adjustable lamp',
        quantity: 5,
        price: 25,
        images: [],
      }),
    ).resolves.toEqual(product);
    await expect(
      service.update('product-1', { price: 30 }),
    ).resolves.toEqual(product);
    await expect(service.remove('product-1')).resolves.toEqual({
      message: 'Product deleted successfully',
    });
    expect(repository.update.mock.calls[0]).toEqual([
      'product-1',
      { quantity: 2 },
    ]);
  });
});
