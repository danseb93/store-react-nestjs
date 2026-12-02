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
});
