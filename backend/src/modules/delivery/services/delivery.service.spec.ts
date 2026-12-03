import { ConflictException, NotFoundException } from '@nestjs/common';
import { Delivery } from '../domain/delivery.entity';
import { DeliveryRepository } from '../domain/delivery.repository';
import { DeliveryService } from './delivery.service';

describe('DeliveryService', () => {
  const readyDelivery = {
    id: 'delivery-1',
    transactionId: 'transaction-1',
    status: 'READY',
    customerEmail: 'customer@example.com',
    recipientName: 'Alex Customer',
    phoneNumber: '573001234567',
    addressLine1: 'Calle 10 # 20-30',
    addressLine2: null,
    country: 'CO',
    region: 'Cundinamarca',
    city: 'Bogotá',
    postalCode: '111111',
    createdAt: new Date(),
  } satisfies Delivery;
  let repository: jest.Mocked<DeliveryRepository>;
  let service: DeliveryService;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findByTransactionId: jest.fn().mockResolvedValue(readyDelivery),
      transitionStatus: jest.fn().mockResolvedValue({
        ...readyDelivery,
        status: 'PREPARING',
      }),
    };
    service = new DeliveryService(repository);
  });

  it('allows only the next delivery lifecycle state', async () => {
    await service.updateStatus('transaction-1', 'PREPARING');

    expect(repository.transitionStatus.mock.calls).toContainEqual([
      'transaction-1',
      'READY',
      'PREPARING',
    ]);
    await expect(
      service.updateStatus('transaction-1', 'DELIVERED'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns a not-found error until an approved transaction has a delivery', async () => {
    repository.findByTransactionId.mockResolvedValue(null);

    await expect(
      service.findByTransactionId('transaction-1'),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.transitionStatus.mock.calls).toHaveLength(0);
  });

  it('rejects a stale transition if another request changed delivery status', async () => {
    repository.findByTransactionId
      .mockResolvedValueOnce(readyDelivery)
      .mockResolvedValueOnce({ ...readyDelivery, status: 'CANCELLED' });
    repository.transitionStatus.mockResolvedValue(null);

    await expect(
      service.updateStatus('transaction-1', 'PREPARING'),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
