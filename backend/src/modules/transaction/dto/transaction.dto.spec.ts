import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTransactionDto } from './transaction.dto';

const validPayload = {
  idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
  userId: '550e8400-e29b-41d4-a716-446655440000',
  items: [{ productId: 'product-1', quantity: 1 }],
  expectedAmountInCents: 5000,
  shippingAddress: {
    country: 'CO',
    addressLine: 'Calle 34 # 56 - 78',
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

describe('CreateTransactionDto', () => {
  it('accepts a transaction linked to an existing customer', async () => {
    const dto = plainToInstance(CreateTransactionDto, validPayload);

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

});
