import { PrismaService } from '../../../../prisma/prisma.service';
import { PrismaTransactionRepository } from './prisma-transaction.repository';

describe('PrismaTransactionRepository', () => {
  it('persists only the safe card method details, never the Wompi token', async () => {
    const create = jest.fn().mockResolvedValue({
      id: 'wompi-transaction-1',
      amountInCents: 5000,
      status: 'PENDING',
      reference: 'store-reference',
      currency: 'COP',
      createdAt: new Date('2026-12-02T10:00:00.000Z'),
      redirectUrl: null,
    });
    const prisma = {
      transaction: { create },
    } as unknown as PrismaService;
    const repository = new PrismaTransactionRepository(prisma);

    await repository.create({
      id: 'wompi-transaction-1',
      idempotencyKey: '2a0ed191-69da-4492-a3c1-c5c427918e60',
      amountInCents: 5000,
      status: 'PENDING',
      reference: 'store-reference',
      customerEmail: 'customer@example.com',
      currency: 'COP',
      createdAt: new Date('2026-12-02T10:00:00.000Z'),
      redirectUrl: null,
      installments: 1,
      shippingAddress: {
        addressLine1: 'Calle 10 # 20-30',
        country: 'CO',
        region: 'Cundinamarca',
        city: 'Bogotá',
        name: 'Alex Customer',
        phoneNumber: '+57 300 123 4567',
        postalCode: '111111',
      },
    });

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          paymentMethod: { type: 'CARD', installments: 1 },
          shippingAddress: {
            address_line_1: 'Calle 10 # 20-30',
            country: 'CO',
            region: 'Cundinamarca',
            city: 'Bogotá',
            name: 'Alex Customer',
            phone_number: '+57 300 123 4567',
            postal_code: '111111',
          },
        }),
      }),
    );
    expect(JSON.stringify(create.mock.calls[0][0])).not.toContain('tok_');
  });
});
