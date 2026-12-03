import { DeliveryController } from './delivery.controller';
import type { DeliveryService } from './services/delivery.service';

const delivery = {
  transactionId: 'transaction-1',
  status: 'READY',
  recipientName: 'Alex Customer',
};

describe('DeliveryController', () => {
  const service = {
    findAll: jest.fn().mockResolvedValue({ deliveries: [delivery], total: 11 }),
    findByTransactionId: jest.fn().mockResolvedValue(delivery),
    updateStatus: jest.fn().mockResolvedValue({
      ...delivery,
      status: 'PREPARING',
    }),
  };
  const controller = new DeliveryController(
    service as unknown as DeliveryService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns delivery pages and pagination metadata', async () => {
    await expect(
      controller.findAll({ page: 2, limit: 5, status: 'READY' }),
    ).resolves.toEqual({
      statusCode: 200,
      success: true,
      message: 'Deliveries retrieved successfully',
      data: [delivery],
      pagination: { page: 2, limit: 5, total: 11, totalPages: 3 },
    });
    expect(service.findAll.mock.calls[0]?.[0]).toEqual({
      page: 2,
      limit: 5,
      status: 'READY',
    });
  });

  it('returns a delivery and advances its status', async () => {
    await expect(
      controller.findByTransactionId('transaction-1'),
    ).resolves.toMatchObject({ statusCode: 200, data: delivery });
    await expect(
      controller.updateStatus('transaction-1', { status: 'PREPARING' }),
    ).resolves.toMatchObject({
      statusCode: 200,
      data: { status: 'PREPARING' },
    });
    expect(service.updateStatus.mock.calls[0]).toEqual([
      'transaction-1',
      'PREPARING',
    ]);
  });

  it('propagates service errors for missing deliveries or invalid transitions', async () => {
    const failure = new Error('invalid delivery transition');
    service.updateStatus.mockRejectedValueOnce(failure);

    await expect(
      controller.updateStatus('transaction-1', { status: 'DELIVERED' }),
    ).rejects.toBe(failure);
  });
});
