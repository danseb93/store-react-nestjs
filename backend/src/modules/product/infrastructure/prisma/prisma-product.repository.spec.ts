import { PrismaProductRepository } from './prisma-product.repository';
import { PrismaService } from '../../../../prisma/prisma.service';

describe('PrismaProductRepository', () => {
  it('applies name and price filters to the list and total count', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const count = jest.fn().mockResolvedValue(0);
    const prisma = {
      product: { findMany, count },
    } as unknown as PrismaService;
    const repository = new PrismaProductRepository(prisma);

    await repository.findAll({
      page: 2,
      limit: 12,
      name: 'lamp',
      minPrice: 20,
      maxPrice: 100,
    });

    const where = {
      name: { contains: 'lamp', mode: 'insensitive' },
      price: { gte: 20, lte: 100 },
    };
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 12, take: 12, where }),
    );
    expect(count).toHaveBeenCalledWith({ where });
  });

  it('supports a one-sided price range', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const count = jest.fn().mockResolvedValue(0);
    const prisma = {
      product: { findMany, count },
    } as unknown as PrismaService;
    const repository = new PrismaProductRepository(prisma);

    await repository.findAll({ page: 1, limit: 10, maxPrice: 50 });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { price: { lte: 50 } } }),
    );
    expect(count).toHaveBeenCalledWith({ where: { price: { lte: 50 } } });
  });

  it('supports name-only and minimum-price filters as well as no filters', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const count = jest.fn().mockResolvedValue(0);
    const repository = new PrismaProductRepository({
      product: { findMany, count },
    } as unknown as PrismaService);

    await repository.findAll({ page: 1, limit: 10, name: 'chair' });
    expect(findMany.mock.calls[0]?.[0].where).toEqual({
      name: { contains: 'chair', mode: 'insensitive' },
    });
    await repository.findAll({ page: 1, limit: 10, minPrice: 20 });
    expect(findMany.mock.calls[1]?.[0].where).toEqual({
      price: { gte: 20 },
    });
    await repository.findAll({ page: 1, limit: 10 });
    expect(findMany.mock.calls[2]?.[0].where).toEqual({});
  });

  it('finds, creates, updates, and deletes products with exact arguments', async () => {
    const findUnique = jest.fn()
      .mockResolvedValueOnce({ id: 'product-1' })
      .mockResolvedValueOnce(null);
    const create = jest.fn().mockResolvedValue({ id: 'product-1' });
    const update = jest.fn().mockResolvedValue({ id: 'product-1' });
    const deleteProduct = jest.fn().mockResolvedValue({ id: 'product-1' });
    const repository = new PrismaProductRepository({
      product: { findUnique, create, update, delete: deleteProduct },
    } as unknown as PrismaService);
    const createData = {
      id: 'product-1',
      name: 'Chair',
      description: 'Wood chair',
      price: 30,
      quantity: 4,
    };

    await expect(repository.findById('product-1')).resolves.toEqual({
      id: 'product-1',
    });
    await expect(repository.findById('missing')).resolves.toBeNull();
    await expect(repository.create(createData)).resolves.toEqual({
      id: 'product-1',
    });
    await expect(
      repository.update('product-1', { quantity: 3 }),
    ).resolves.toEqual({ id: 'product-1' });
    await expect(repository.delete('product-1')).resolves.toEqual({
      id: 'product-1',
    });

    expect(findUnique.mock.calls).toEqual([
      [{ where: { id: 'product-1' } }],
      [{ where: { id: 'missing' } }],
    ]);
    expect(create.mock.calls[0]?.[0]).toEqual({ data: createData });
    expect(update.mock.calls[0]?.[0]).toEqual({
      where: { id: 'product-1' },
      data: { quantity: 3 },
    });
    expect(deleteProduct.mock.calls[0]?.[0]).toEqual({
      where: { id: 'product-1' },
    });
  });

  it('propagates database failures instead of returning empty results', async () => {
    const failure = new Error('database unavailable');
    const repository = new PrismaProductRepository({
      product: {
        findMany: jest.fn().mockRejectedValue(failure),
        count: jest.fn().mockResolvedValue(0),
      },
    } as unknown as PrismaService);

    await expect(
      repository.findAll({ page: 1, limit: 10 }),
    ).rejects.toBe(failure);
  });
});
