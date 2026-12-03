import { TransactionController } from './transaction.controller';
import type { Transaction } from './domain/transaction.entity';
import type { CreateTransactionDto } from './dto/transaction.dto';
import type { TransactionService } from './services/transaction.service';

const transaction = {
  id: 'transaction-1',
  userId: 'user-1',
  reference: 'store-reference',
  amountInCents: 5000,
  subtotalInCents: 4000,
  taxRate: 0.19,
  taxInCents: 760,
  deliveryFeeInCents: 240,
  currency: 'COP',
  status: 'PENDING' as const,
  statusMessage: 'Processing',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  redirectUrl: null,
};
const createRequest: CreateTransactionDto = {
  userId: '550e8400-e29b-41d4-a716-446655440000',
  idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
  items: [{ productId: 'product-1', quantity: 1 }],
  expectedAmountInCents: 5000,
  shippingAddress: {
    country: 'CO',
    addressLine: 'Calle 10 # 20-30',
    city: 'Bogotá',
    department: 'Cundinamarca',
    postalCode: '111111',
  },
  cardToken: 'tok_test_example',
  installments: 1,
  acceptanceToken: 'acceptance-token',
  acceptPersonalAuth: 'personal-data-token',
  acceptedTerms: true,
  acceptedPersonalData: true,
};

describe('TransactionController', () => {
  const service = {
    getAcceptanceTerms: jest.fn().mockResolvedValue({ acceptanceToken: 'token' }),
    getTokenizationPublicKey: jest.fn().mockResolvedValue('wompi-encryption-key'),
    tokenizeEncryptedCard: jest.fn().mockResolvedValue('tok_test_123'),
    quote: jest.fn().mockResolvedValue({ amountInCents: 5000 }),
    create: jest.fn().mockResolvedValue(transaction as Transaction),
    findById: jest.fn().mockResolvedValue(transaction as Transaction),
  };
  const controller = new TransactionController(
    service as unknown as TransactionService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns acceptance terms and a calculated quote', async () => {
    const acceptance = await controller.getAcceptanceTerms();
    expect(acceptance).toMatchObject({
      statusCode: 200,
      success: true,
      data: { acceptanceToken: 'token' },
    });
    expect(acceptance.data).not.toHaveProperty('publicKey');

    const quote = await controller.quote({ items: [] });
    expect(quote).toMatchObject({
      statusCode: 200,
      success: true,
      data: { amountInCents: 5000 },
    });
    expect(service.quote.mock.calls[0]?.[0]).toEqual({ items: [] });
  });

  it('returns the tokenization key fetched through the backend', async () => {
    await expect(controller.getTokenizationKey()).resolves.toMatchObject({
      statusCode: 200,
      success: true,
      data: { publicKey: 'wompi-encryption-key' },
    });
    expect(service.getTokenizationPublicKey).toHaveBeenCalledTimes(1);
  });

  it('forwards only the encrypted card payload to Wompi tokenization', async () => {
    await expect(
      controller.tokenizeCard({ payload: 'a.b.c.d.e' }),
    ).resolves.toMatchObject({
      statusCode: 200,
      success: true,
      data: { token: 'tok_test_123' },
    });
    expect(service.tokenizeEncryptedCard).toHaveBeenCalledWith('a.b.c.d.e');
  });

  it('returns normalized transaction responses for create and status lookup', async () => {
    const created = await controller.create(createRequest);
    expect(created).toMatchObject({
      statusCode: 202,
      success: true,
      data: {
        id: 'transaction-1',
        userId: 'user-1',
        status: 'PENDING',
        redirectUrl: null,
      },
    });

    const current = await controller.findById('transaction-1');
    expect(current).toMatchObject({
      statusCode: 200,
      success: true,
      data: { id: 'transaction-1', reference: 'store-reference' },
    });
    expect(service.findById.mock.calls[0]?.[0]).toBe('transaction-1');
  });

  it('normalizes absent optional transaction fields to null in responses', async () => {
    service.findById.mockResolvedValueOnce({
      ...transaction,
      userId: undefined,
      statusMessage: undefined,
      redirectUrl: undefined,
    } as Transaction);

    await expect(controller.findById('transaction-1')).resolves.toMatchObject({
      data: {
        userId: null,
        statusMessage: null,
        redirectUrl: null,
      },
    });
  });

  it('propagates service errors for expected NestJS handling', async () => {
    const failure = new Error('transaction unavailable');
    service.findById.mockRejectedValueOnce(failure);

    await expect(controller.findById('missing')).rejects.toBe(failure);
  });
});
