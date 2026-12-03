import { createHash } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  InsufficientStockError,
  TransactionRepository,
} from '../domain/transaction.repository';
import { WompiGateway } from '../domain/wompi.gateway';
import { TransactionService } from './transaction.service';

describe('TransactionService', () => {
  const amountInCents = 2_005_950;
  const dto: CreateTransactionDto = {
    idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
    userId: '550e8400-e29b-41d4-a716-446655440000',
    expectedAmountInCents: amountInCents,
    items: [{ productId: 'product-1', quantity: 2 }],
    shippingAddress: {
      country: 'CO',
      addressLine: 'Calle 10 # 20-30',
      city: 'Bogotá',
      department: 'Cundinamarca',
      postalCode: '111111',
      deliveryInstructions: 'Apartamento 502',
    },
    cardToken: 'tok_test_example',
    installments: 1,
    acceptanceToken: 'acceptance-token',
    acceptPersonalAuth: 'personal-data-token',
    acceptedTerms: true,
    acceptedPersonalData: true,
  };
  const providerTransaction = {
    id: dto.idempotencyKey,
    wompiTransactionId: 'wompi-transaction-1',
    reference: `store-${dto.idempotencyKey}`,
    createdAt: new Date(),
    subtotalInCents: 5000,
    taxRate: 0.19,
    taxInCents: 950,
    deliveryFeeInCents: 2_000_000,
    amountInCents,
    currency: 'COP',
    status: 'PENDING' as const,
    statusMessage: 'La transacción está siendo procesada',
    redirectUrl: null,
  };
  const wompiTransaction = {
    id: 'wompi-transaction-1',
    reference: `store-${dto.idempotencyKey}`,
    createdAt: new Date('2026-12-02T10:00:00.000Z'),
    amountInCents,
    currency: 'COP',
    status: 'PENDING' as const,
    statusMessage: 'La transacción está siendo procesada',
    redirectUrl: null,
  };

  let repository: jest.Mocked<TransactionRepository>;
  let gateway: jest.Mocked<WompiGateway>;
  let service: TransactionService;
  const configService = {
    get: jest.fn().mockReturnValue(undefined),
    getOrThrow: jest.fn().mockReturnValue('integrity-secret'),
  } as unknown as ConfigService;

  beforeEach(() => {
    repository = {
      findCheckoutProducts: jest
        .fn()
        .mockResolvedValue([
          { id: 'product-1', name: 'Test product', price: 25, quantity: 5 },
        ]),
      findUserById: jest.fn().mockResolvedValue({
        id: '550e8400-e29b-41d4-a716-446655440000',
        fullName: 'Alex Customer',
        email: 'customer@example.com',
        phoneNumber: '+57 330 765 4321',
        legalId: '1234567890',
        legalIdType: 'CC',
      }),
      findByIdempotencyKey: jest.fn().mockResolvedValue(null),
      findById: jest.fn(),
      reserveAndCreate: jest.fn().mockResolvedValue({
        transaction: providerTransaction,
        created: true,
      }),
      attachWompiTransaction: jest.fn().mockResolvedValue(providerTransaction),
      updateStatus: jest.fn(),
    };
    gateway = {
      getAcceptanceTerms: jest.fn(),
      createTransaction: jest.fn().mockResolvedValue(wompiTransaction),
      getTransaction: jest.fn(),
      getTransactionByReference: jest.fn().mockResolvedValue(null),
    };
    service = new TransactionService(repository, gateway, configService);
  });

  it('quotes subtotal, 19% VAT and national delivery using database prices', async () => {
    await expect(service.quote(dto)).resolves.toEqual({
      items: [
        {
          productId: 'product-1',
          productName: 'Test product',
          quantity: 2,
          unitPriceInCents: 2500,
          lineTotalInCents: 5000,
        },
      ],
      subtotalInCents: 5000,
      taxRate: 0.19,
      taxInCents: 950,
      deliveryFeeInCents: 2_000_000,
      amountInCents,
      currency: 'COP',
    });
  });

  it('reserves and persists a pending attempt before sending the exact amount to Wompi', async () => {
    const transaction = await service.create(dto);
    const expectedSignature = createHash('sha256')
      .update(`store-${dto.idempotencyKey}${amountInCents}COPintegrity-secret`)
      .digest('hex');
    const record = repository.reserveAndCreate.mock.calls[0]?.[0];

    expect(record).toEqual(
      expect.objectContaining({
        id: dto.idempotencyKey,
        idempotencyKey: dto.idempotencyKey,
        amountInCents,
        subtotalInCents: 5000,
        taxRate: 0.19,
        taxInCents: 950,
        deliveryFeeInCents: 2_000_000,
        userId: '550e8400-e29b-41d4-a716-446655440000',
        customerEmail: 'customer@example.com',
        customerData: {
          phoneNumber: '573307654321',
          fullName: 'Alex Customer',
          legalId: '1234567890',
          legalIdType: 'CC',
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
      }),
    );
    expect(JSON.stringify(record)).not.toContain('tok_test_example');
    expect(
      repository.reserveAndCreate.mock.invocationCallOrder[0],
    ).toBeLessThan(gateway.createTransaction.mock.invocationCallOrder[0]!);
    expect(gateway.createTransaction.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({
        amountInCents,
        signature: expectedSignature,
        paymentMethod: {
          type: 'CARD',
          token: 'tok_test_example',
          installments: 1,
        },
        customerData: {
          phoneNumber: '573307654321',
          fullName: 'Alex Customer',
          legalId: '1234567890',
          legalIdType: 'CC',
        },
        shippingAddress: {
          addressLine1: 'Calle 10 # 20-30',
          addressLine2: 'Apartamento 502',
          country: 'CO',
          region: 'Cundinamarca',
          city: 'Bogotá',
          name: 'Alex Customer',
          phoneNumber: '573307654321',
          postalCode: '111111',
        },
      }),
    );
    expect(repository.attachWompiTransaction.mock.calls[0]).toEqual([
      dto.idempotencyKey,
      wompiTransaction.id,
      'PENDING',
      wompiTransaction.statusMessage,
      null,
    ]);
    expect(transaction.status).toBe('PENDING');
  });

  it('rejects a stale quote before reserving inventory or calling Wompi', async () => {
    await expect(
      service.create({ ...dto, expectedAmountInCents: 5000 }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(repository.reserveAndCreate.mock.calls).toHaveLength(0);
    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });

  it('does not initiate a second Wompi transaction for an idempotent retry', async () => {
    repository.findByIdempotencyKey.mockResolvedValue({
      ...providerTransaction,
      wompiTransactionId: null,
    });

    await service.create(dto);

    expect(gateway.getTransactionByReference.mock.calls[0]).toEqual([
      providerTransaction.reference,
    ]);
    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
    expect(repository.reserveAndCreate.mock.calls).toHaveLength(0);
  });

  it('expires an orphaned pending attempt after the reservation window', async () => {
    repository.findByIdempotencyKey.mockResolvedValue({
      ...providerTransaction,
      createdAt: new Date(Date.now() - 31 * 60_000),
      wompiTransactionId: null,
    });

    await service.create(dto);

    expect(repository.updateStatus.mock.calls[0]?.slice(0, 2)).toEqual([
      dto.idempotencyKey,
      'EXPIRED',
    ]);
    expect(repository.updateStatus.mock.calls[0]?.[2]).toEqual(
      expect.any(String),
    );
    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });

  it('requires explicit acceptance of both agreements', async () => {
    await expect(
      service.create({ ...dto, acceptedPersonalData: false }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(repository.reserveAndCreate.mock.calls).toHaveLength(0);
  });

  it('rejects products that do not exist in the database', async () => {
    repository.findCheckoutProducts.mockResolvedValue([]);

    await expect(service.create(dto)).rejects.toBeInstanceOf(NotFoundException);

    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });

  it('rejects a missing user before reserving inventory', async () => {
    repository.findUserById.mockResolvedValue(null);

    await expect(service.create(dto)).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.reserveAndCreate.mock.calls).toHaveLength(0);
    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });

  it('rejects a stock race detected during the atomic reservation', async () => {
    repository.reserveAndCreate.mockRejectedValue(
      new InsufficientStockError('product-1'),
    );

    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    expect(gateway.createTransaction.mock.calls).toHaveLength(0);
  });
});
