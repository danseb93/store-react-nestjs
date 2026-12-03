import { PrismaService } from '../../../../prisma/prisma.service';
import { PrismaDeliveryRepository } from './prisma-delivery.repository';

const delivery = {
  id: 'delivery-1',
  transactionId: 'transaction-1',
  status: 'READY',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('PrismaDeliveryRepository', () => {
  it('lists deliveries with optional status filtering and pagination', async () => {
    const findMany = jest.fn().mockResolvedValue([delivery]);
    const count = jest.fn().mockResolvedValue(1);
    const repository = new PrismaDeliveryRepository({
      delivery: { findMany, count },
    } as unknown as PrismaService);

    await expect(
      repository.findAll({
        page: 2,
        limit: 5,
        status: 'READY',
      }),
    ).resolves.toEqual({ deliveries: [delivery], total: 1 });
    expect(findMany.mock.calls[0]?.[0]).toEqual({
      where: { status: 'READY' },
      skip: 5,
      take: 5,
      orderBy: { createdAt: 'desc' },
    });
    expect(count.mock.calls[0]?.[0]).toEqual({ where: { status: 'READY' } });

    await repository.findAll({ page: 1, limit: 10 });
    expect(findMany.mock.calls[1]?.[0].where).toEqual({});
  });

  it('looks up by transaction ID and returns null for an absent delivery', async () => {
    const findUnique = jest.fn()
      .mockResolvedValueOnce(delivery)
      .mockResolvedValueOnce(null);
    const repository = new PrismaDeliveryRepository({
      delivery: { findUnique },
    } as unknown as PrismaService);

    await expect(
      repository.findByTransactionId('transaction-1'),
    ).resolves.toEqual(delivery);
    await expect(
      repository.findByTransactionId('missing'),
    ).resolves.toBeNull();
    expect(findUnique.mock.calls).toEqual([
      [{ where: { transactionId: 'transaction-1' } }],
      [{ where: { transactionId: 'missing' } }],
    ]);
  });

  it('returns null when the conditional state transition loses a race', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 0 });
    const findUnique = jest.fn();
    const repository = new PrismaDeliveryRepository({
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({ delivery: { updateMany, findUnique } }),
      ),
    } as unknown as PrismaService);

    await expect(
      repository.transitionStatus('transaction-1', 'READY', 'PREPARING'),
    ).resolves.toBeNull();
    expect(updateMany.mock.calls[0]?.[0]).toEqual({
      where: { transactionId: 'transaction-1', status: 'READY' },
      data: { status: 'PREPARING' },
    });
    expect(findUnique.mock.calls).toHaveLength(0);
  });

  it('returns the updated row and surfaces an inconsistent state after mutation', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const findUnique = jest.fn().mockResolvedValueOnce(delivery);
    const repository = new PrismaDeliveryRepository({
      $transaction: jest.fn(
        async (callback: (client: unknown) => Promise<unknown>) =>
          callback({ delivery: { updateMany, findUnique } }),
      ),
    } as unknown as PrismaService);

    await expect(
      repository.transitionStatus('transaction-1', 'READY', 'PREPARING'),
    ).resolves.toEqual(delivery);
    expect(findUnique.mock.calls[0]?.[0]).toEqual({
      where: { transactionId: 'transaction-1' },
    });

    findUnique.mockResolvedValueOnce(null);
    await expect(
      repository.transitionStatus('transaction-1', 'READY', 'PREPARING'),
    ).rejects.toThrow(
      'Delivery for transaction transaction-1 disappeared after status update',
    );
  });
});
