import { PrismaService } from '../../../../prisma/prisma.service';
import { InsufficientStockError } from '../../domain/transaction.repository';
import { PrismaTransactionRepository } from './prisma-transaction.repository';

const transactionRow = {
  id: '2a0ed191-69da-4492-a3c1-c5c427918e60',
  idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
  amountInCents: 2_005_950,
  subtotalInCents: 5000,
  taxRate: 0.19,
  taxInCents: 950,
  deliveryFeeInCents: 2_000_000,
  status: 'PENDING',
  statusMessage: null,
  reference: 'store-reference',
  currency: 'COP',
  customerData: {
    phone_number: '573307654321',
    full_name: 'Alex Customer',
    legal_id: '1234567890',
    legal_id_type: 'CC',
  },
  createdAt: new Date('2026-12-02T10:00:00.000Z'),
  redirectUrl: null,
  wompiTransactionId: null,
};

const createRecord = {
  id: transactionRow.id,
  idempotencyKey: transactionRow.idempotencyKey,
  userId: '550e8400-e29b-41d4-a716-446655440000',
  amountInCents: transactionRow.amountInCents,
  subtotalInCents: transactionRow.subtotalInCents,
  taxRate: transactionRow.taxRate,
  taxInCents: transactionRow.taxInCents,
  deliveryFeeInCents: transactionRow.deliveryFeeInCents,
  reference: transactionRow.reference,
  customerEmail: 'customer@example.com',
  customerData: {
    phoneNumber: '573307654321',
    fullName: 'Alex Customer',
    legalId: '1234567890',
    legalIdType: 'CC',
  },
  currency: 'COP',
  installments: 1,
  shippingAddress: {
    addressLine1: 'Calle 10 # 20-30',
    addressLine2: 'Apartamento 502',
    country: 'CO' as const,
    region: 'Cundinamarca',
    city: 'Bogotá',
    name: 'Alex Customer',
    phoneNumber: '573001234567',
    postalCode: '111111',
  },
  items: [
    {
      productId: 'product-1',
      productName: 'Test product',
      quantity: 2,
      unitPriceInCents: 2500,
      lineTotalInCents: 5000,
    },
  ],
};

describe('PrismaTransactionRepository', () => {
  it('reserves stock and persists transaction items and safe card details atomically', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const create = jest.fn().mockResolvedValue(transactionRow);
    const prisma = {
      product: { updateMany },
      transaction: { create },
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            product: { updateMany },
            transaction: { create },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await repository.reserveAndCreate(createRecord);

    expect(updateMany).toHaveBeenCalledWith({
      where: { id: 'product-1', quantity: { gte: 2 } },
      data: { quantity: { decrement: 2 } },
    });
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'PENDING',
          userId: '550e8400-e29b-41d4-a716-446655440000',
          paymentMethod: { type: 'CARD', installments: 1 },
          customerData: {
            phone_number: '573307654321',
            full_name: 'Alex Customer',
            legal_id: '1234567890',
            legal_id_type: 'CC',
          },
          items: { create: createRecord.items },
          shippingAddress: expect.objectContaining({
            address_line_1: 'Calle 10 # 20-30',
            phone_number: '573001234567',
          }),
        }),
      }),
    );
    expect(JSON.stringify(create.mock.calls[0]?.[0])).not.toContain('tok_');
  });

  it('rolls back rather than creating an attempt if inventory cannot be reserved', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 0 });
    const create = jest.fn();
    const prisma = {
      transaction: { findUnique: jest.fn().mockResolvedValue(null) },
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            product: { updateMany },
            transaction: { create },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await expect(
      repository.reserveAndCreate(createRecord),
    ).rejects.toBeInstanceOf(InsufficientStockError);
    expect(create).not.toHaveBeenCalled();
  });

  it('returns the existing attempt if an idempotent race loses the stock update', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 0 });
    const findUnique = jest.fn().mockResolvedValue(transactionRow);
    const prisma = {
      transaction: { findUnique },
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            product: { updateMany },
            transaction: { create: jest.fn() },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await expect(repository.reserveAndCreate(createRecord)).resolves.toEqual({
      transaction: expect.objectContaining({ id: transactionRow.id }),
      created: false,
    });
  });

  it('releases reserved quantities when Wompi rejects payment', async () => {
    const item = { productId: 'product-1', quantity: 2 };
    const productUpdate = jest.fn().mockResolvedValue({ count: 1 });
    const current = {
      ...transactionRow,
      items: [item],
      shippingAddress: {
        address_line_1: 'Calle 10 # 20-30',
        country: 'CO',
        region: 'Cundinamarca',
        city: 'Bogotá',
        name: 'Alex Customer',
        phone_number: '573001234567',
        postal_code: '111111',
      },
    };
    const findUnique = jest.fn().mockResolvedValue(current);
    const findUniqueOrThrow = jest.fn().mockResolvedValue({
      ...transactionRow,
      status: 'DECLINED',
      statusMessage: 'Declined',
    });
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const prisma = {
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            transaction: { findUnique, updateMany, findUniqueOrThrow },
            product: { updateMany: productUpdate },
            delivery: { upsert: jest.fn() },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    const result = await repository.updateStatus(
      transactionRow.id,
      'DECLINED',
      'Declined',
    );

    expect(productUpdate).toHaveBeenCalledWith({
      where: { id: 'product-1' },
      data: { quantity: { increment: 2 } },
    });
    expect(result.status).toBe('DECLINED');
  });

  it('does not release reserved quantities a second time for a terminal payment', async () => {
    const productUpdate = jest.fn();
    const prisma = {
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            transaction: {
              findUnique: jest.fn().mockResolvedValue({
                ...transactionRow,
                status: 'DECLINED',
                items: [{ productId: 'product-1', quantity: 2 }],
              }),
            },
            product: { updateMany: productUpdate },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await repository.updateStatus(transactionRow.id, 'DECLINED', 'Declined');

    expect(productUpdate.mock.calls).toHaveLength(0);
  });

  it('creates a delivery only when payment is approved', async () => {
    const current = {
      ...transactionRow,
      customerEmail: 'customer@example.com',
      items: [],
      shippingAddress: {
        address_line_1: 'Calle 10 # 20-30',
        country: 'CO',
        region: 'Cundinamarca',
        city: 'Bogotá',
        name: 'Alex Customer',
        phone_number: '573001234567',
        postal_code: '111111',
      },
    };
    const deliveryUpsert = jest.fn().mockResolvedValue({});
    const productUpdate = jest.fn();
    const prisma = {
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            transaction: {
              findUnique: jest.fn().mockResolvedValue(current),
              updateMany: jest.fn().mockResolvedValue({ count: 1 }),
              findUniqueOrThrow: jest.fn().mockResolvedValue({
                ...transactionRow,
                status: 'APPROVED',
              }),
            },
            product: { updateMany: productUpdate },
            delivery: { upsert: deliveryUpsert },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await repository.updateStatus(transactionRow.id, 'APPROVED', 'Approved');

    expect(deliveryUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { transactionId: transactionRow.id },
        create: expect.objectContaining({
          customerEmail: 'customer@example.com',
          recipientName: 'Alex Customer',
          city: 'Bogotá',
        }),
      }),
    );
    expect(productUpdate).not.toHaveBeenCalled();
  });

  it('recovers the existing attempt after a unique-key race', async () => {
    const findUnique = jest.fn().mockResolvedValue(transactionRow);
    const prisma = {
      transaction: { findUnique },
      $transaction: jest
        .fn()
        .mockRejectedValue({ code: 'P2002' }),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await expect(repository.reserveAndCreate(createRecord)).resolves.toEqual({
      transaction: expect.objectContaining({ id: transactionRow.id }),
      created: false,
    });
    expect(findUnique).toHaveBeenCalledWith({
      where: { idempotencyKey: createRecord.idempotencyKey },
    });
  });

  it('does not release inventory when an attempt is already terminal', async () => {
    const productUpdate = jest.fn();
    const prisma = {
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            transaction: {
              findUnique: jest.fn().mockResolvedValue({
                ...transactionRow,
                status: 'APPROVED',
                items: [{ productId: 'product-1', quantity: 2 }],
              }),
            },
            product: { updateMany: productUpdate },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await repository.updateStatus(transactionRow.id, 'DECLINED', 'Declined');

    expect(productUpdate).not.toHaveBeenCalled();
  });

  it('returns the concurrent transaction status when another reconciliation wins', async () => {
    const reread = {
      ...transactionRow,
      status: 'APPROVED',
    };
    const findUniqueOrThrow = jest.fn().mockResolvedValue(reread);
    const updateMany = jest.fn().mockResolvedValue({ count: 0 });
    const deliveryUpsert = jest.fn();
    const prisma = {
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            transaction: {
              findUnique: jest.fn().mockResolvedValue({
                ...transactionRow,
                items: [],
                shippingAddress: {},
              }),
              updateMany,
              findUniqueOrThrow,
            },
            product: { updateMany: jest.fn() },
            delivery: { upsert: deliveryUpsert },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await expect(
      repository.updateStatus(transactionRow.id, 'APPROVED', 'Approved'),
    ).resolves.toEqual(expect.objectContaining({ status: 'APPROVED' }));
    expect(findUniqueOrThrow).toHaveBeenCalledTimes(1);
    expect(deliveryUpsert).not.toHaveBeenCalled();
  });

  it('rejects invalid shipping data rather than creating an approved delivery', async () => {
    const prisma = {
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({
            transaction: {
              findUnique: jest.fn().mockResolvedValue({
                ...transactionRow,
                customerEmail: 'customer@example.com',
                items: [],
                shippingAddress: { address_line_1: 42 },
              }),
              updateMany: jest.fn().mockResolvedValue({ count: 1 }),
              findUniqueOrThrow: jest.fn(),
            },
            product: { updateMany: jest.fn() },
            delivery: { upsert: jest.fn() },
          }),
      ),
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await expect(
      repository.updateStatus(transactionRow.id, 'APPROVED', 'Approved'),
    ).rejects.toThrow('Invalid address_line_1 persisted for transaction');
  });
});
