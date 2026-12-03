import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateTransactionDto } from './transaction.dto';

const validPayload = {
  idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
  items: [{ productId: 'product-1', quantity: 1 }],
  expectedAmountInCents: 5000,
  shippingAddress: {
    country: 'CO',
    recipientName: 'Juan Pérez',
    phone: '573307654321',
    addressLine: 'Calle 34 # 56 - 78',
    city: 'Bogotá',
    department: 'Cundinamarca',
    postalCode: '111111',
  },
  customerData: {
    phoneNumber: '573307654321',
    fullName: 'Juan Alfonso Pérez Rodríguez',
    legalId: '1234567890',
    legalIdType: 'CC',
  },
  customerEmail: 'juan@example.com',
  cardToken: 'tok_test_example',
  installments: 1,
  acceptanceToken: 'acceptance-token',
  acceptPersonalAuth: 'personal-data-token',
  acceptedTerms: true,
  acceptedPersonalData: true,
};

describe('CreateTransactionDto', () => {
  it('accepts a complete customer_data object', async () => {
    const dto = plainToInstance(CreateTransactionDto, validPayload);

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects unsupported legal identification types', async () => {
    const dto = plainToInstance(CreateTransactionDto, {
      ...validPayload,
      customerData: { ...validPayload.customerData, legalIdType: 'OTHER' },
    });

    const errors = await validate(dto);
    const customerDataError = errors.find(
      (error) => error.property === 'customerData',
    );

    expect(
      customerDataError?.children?.find(
        (error) => error.property === 'legalIdType',
      ),
    ).toBeDefined();
  });
});
