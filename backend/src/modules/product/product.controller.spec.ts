import { ProductController } from './product.controller';
import type { CreateProductDto } from './dto/product.dto';
import type { ProductService } from './services/product.service';

const product = {
  id: 'product-1',
  name: 'Desk lamp',
  quantity: 5,
  price: 25,
};
const stock = {
  productId: 'product-1',
  quantity: 5,
  updatedAt: new Date('2026-01-02T00:00:00.000Z'),
};

describe('ProductController', () => {
  const service = {
    findAll: jest.fn().mockResolvedValue({ products: [product], total: 11 }),
    findById: jest.fn().mockResolvedValue(product),
    getStock: jest.fn().mockResolvedValue(stock),
    updateStock: jest.fn().mockResolvedValue(stock),
    create: jest.fn().mockResolvedValue(product),
    update: jest.fn().mockResolvedValue(product),
    remove: jest.fn().mockResolvedValue({ message: 'Product deleted successfully' }),
  };
  const controller = new ProductController(service as unknown as ProductService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns catalog pages and calculated pagination metadata', async () => {
    await expect(
      controller.findAll({ page: 2, limit: 5 }),
    ).resolves.toEqual({
      statusCode: 200,
      success: true,
      message: 'Products retrieved successfully',
      data: [product],
      pagination: { page: 2, limit: 5, total: 11, totalPages: 3 },
    });
    expect(service.findAll.mock.calls[0]?.[0]).toEqual({
      page: 2,
      limit: 5,
    });
  });

  it('returns product and stock data for reads and stock updates', async () => {
    await expect(controller.findById('product-1')).resolves.toMatchObject({
      statusCode: 200,
      data: product,
    });
    await expect(controller.getStock('product-1')).resolves.toMatchObject({
      statusCode: 200,
      data: stock,
    });
    await expect(
      controller.updateStock('product-1', { quantity: 0 }),
    ).resolves.toMatchObject({ statusCode: 200, data: stock });
    expect(service.updateStock.mock.calls[0]).toEqual(['product-1', 0]);
  });

  it('maps product create, update, and delete operations to success responses', async () => {
    await expect(
      controller.create({
        name: 'Desk lamp',
        description: 'Adjustable lamp',
        quantity: 5,
        price: 25,
        images: [],
      } satisfies CreateProductDto),
    ).resolves.toMatchObject({ statusCode: 201, data: product });
    await expect(
      controller.update('product-1', { name: 'Updated' }),
    ).resolves.toMatchObject({ statusCode: 200, data: product });
    await expect(controller.remove('product-1')).resolves.toEqual({
      statusCode: 200,
      success: true,
      message: 'Product deleted successfully',
    });
  });

  it('propagates service errors to NestJS exception handling', async () => {
    const failure = new Error('insufficient inventory');
    service.updateStock.mockRejectedValueOnce(failure);

    await expect(
      controller.updateStock('product-1', { quantity: 3 }),
    ).rejects.toBe(failure);
  });
});
