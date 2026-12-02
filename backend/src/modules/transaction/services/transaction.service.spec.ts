import { createHash } from 'node:crypto';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TransactionRepository } from '../domain/transaction.repository';
import { WompiGateway } from '../domain/wompi.gateway';
import { CreateTransactionDto } from '../dto/transaction.dto';
import { TransactionService } from './transaction.service';

describe('TransactionService', () => {
  const dto: CreateTransactionDto = {
    idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
    items: [{ productId: 'product-1', quantity: 2 }],
    shippingAddress: {
      country: 'CO',
      recipientName: 'Alex Customer',
      phone: '+57 300 123 4567',
      addressLine: 'Calle 10 # 20-30',
      city: 'Bogotá',
      department: 'Cundinamarca',
      postalCode: '111111',
      deliveryInstructions: 'Apartamento 502',
    },
    customerEmail: 'customer@example.com',
    cardToken: 'tok_test_example',
    installments: 1,
    acceptanceToken: 'acceptance-token',
    acceptPersonalAuth: 'personal-data-token',
    acceptedTerms: true,
    acceptedPersonalData: true,
  };
  const providerTransaction = {
    id: 'wompi-transaction-1',
    reference: `store-${dto.idempotencyKey}`,
    createdAt: new Date('2026-12-02T10:00:00.000Z'),
    amountInCents: 5000,
    currency: 'COP',
    status: 'PENDING' as const,
    statusMessage: 'La transacción está siendo procesada',
    redirectUrl: null,
  };

  let repository: jest.Mocked<TransactionRepository>;
  let gateway: jest.Mocked<WompiGateway>;
  let service: TransactionService;
  const configService = {
    getOrThrow: jest.fn().mockReturnValue('integrity-secret'),
  } as unknown as ConfigService;

  beforeEach(() => {
    repository = {
      findCheckoutProducts: jest.fn().mockResolvedValue([
        { id: 'product-1', price: 25 },
      ]),
      findByIdempotencyKey: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      create: jest.fn().mockResolvedValue(providerTransaction),
      updateStatus: jest.fn(),
    };
    gateway = {
      getAcceptanceTerms: jest.fn(),
      createTransaction: jest.fn().mockResolvedValue(providerTransaction),
      getTransaction: jest.fn(),
    };
    service = new TransactionService(repository, gateway, configService);
  });

  it('calculates the total from database prices and never persists the card token', async () => {
    const transaction = await service.create(dto);
    const expectedSignature = createHash('sha256')
      .update(
        `store-${dto.idempotencyKey}5000COPintegrity-secret`,
      )
      .digest('hex');

    expect(gateway.createTransaction.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({
        amountInCents: 5000,
        signature: expectedSignature,
        paymentMethod: {
          type: 'CARD',
          token: 'tok_test_example',
          installments: 1,
        },
        shippingAddress: {
          addressLine1: 'Calle 10 # 20-30',
          addressLine2: 'Apartamento 502',
          country: 'CO',
          region: 'Cundinamarca',
          city: 'Bogotá',
          name: 'Alex Customer',
          phoneNumber: '573001234567',
          postalCode: '111111',
        },
      }),
    );
    expect(JSON.stringify(repository.create.mock.calls[0]?.[0])).not.toContain(
      'tok_test_example',
    );
    expect(repository.create.mock.calls[0]?.[0].shippingAddress).toEqual(
      expect.objectContaining({
        addressLine1: 'Calle 10 # 20-30',
        addressLine2: 'Apartamento 502',
        country: 'CO',
        region: 'Cundinamarca',
        city: 'Bogotá',
        name: 'Alex Customer',
        phoneNumber: '573001234567',
        postalCode: '111111',
      }),
    );
    expect(transaction.status).toBe('PENDING');
  });

  it('does not create another charge for an existing idempotency key', async () => {
    repository.findByIdempotencyKey.mockResolvedValue(providerTransaction);

    await service.create(dto);

    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
    expect(repository.create.mock.calls).toHaveLength(0);
  });

  it('requires explicit acceptance of both agreements', async () => {
    await expect(
      service.create(
        Object.assign(new CreateTransactionDto(), dto, {
          acceptedPersonalData: false,
        }),
      ),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });

  it('rejects products that do not exist in the database', async () => {
    repository.findCheckoutProducts.mockResolvedValue([]);

    await expect(service.create(dto)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });
});
