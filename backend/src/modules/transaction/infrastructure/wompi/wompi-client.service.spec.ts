import { ConfigService } from '@nestjs/config';
import { WompiClientService } from './wompi-client.service';

describe('WompiClientService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends the card transaction with Wompi shipping_address field names', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            id: 'wompi-transaction-1',
            reference: 'store-reference',
            created_at: '2026-12-02T10:00:00.000Z',
            amount_in_cents: 5000,
            currency: 'COP',
            status: 'PENDING',
          },
        }),
        { status: 201 },
      ),
    );
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('prv_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);

    await client.createTransaction({
      acceptanceToken: 'acceptance-token',
      acceptPersonalAuth: 'personal-data-token',
      amountInCents: 5000,
      currency: 'COP',
      customerEmail: 'customer@example.com',
      customerData: {
        phoneNumber: '573307654321',
        fullName: 'Juan Alfonso Pérez Rodríguez',
        legalId: '1234567890',
        legalIdType: 'CC',
      },
      paymentMethod: {
        type: 'CARD',
        token: 'tok_test_example',
        installments: 1,
      },
      shippingAddress: {
        addressLine1: 'Calle 34 # 56 - 78',
        addressLine2: 'Apartamento 502',
        country: 'CO',
        region: 'Cundinamarca',
        city: 'Bogotá',
        name: 'Pepe Perez',
        phoneNumber: '573109999999',
        postalCode: '111111',
      },
      reference: 'store-reference',
      signature: 'integrity-signature',
    });

    const requestBody = fetch.mock.calls[0]?.[1]?.body;
    if (typeof requestBody !== 'string') {
      throw new Error('Expected Wompi request body to be a JSON string');
    }

    expect(JSON.parse(requestBody)).toEqual(
      expect.objectContaining({
        acceptance_token: 'acceptance-token',
        accept_personal_auth: 'personal-data-token',
        amount_in_cents: 5000,
        currency: 'COP',
        customer_email: 'customer@example.com',
        customer_data: {
          phone_number: '573307654321',
          full_name: 'Juan Alfonso Pérez Rodríguez',
          legal_id: '1234567890',
          legal_id_type: 'CC',
        },
        payment_method_type: 'CARD',
        payment_method: {
          type: 'CARD',
          token: 'tok_test_example',
          installments: 1,
        },
        shipping_address: {
          address_line_1: 'Calle 34 # 56 - 78',
          address_line_2: 'Apartamento 502',
          country: 'CO',
          region: 'Cundinamarca',
          city: 'Bogotá',
          name: 'Pepe Perez',
          phone_number: '573109999999',
          postal_code: '111111',
        },
        reference: 'store-reference',
        signature: 'integrity-signature',
      }),
    );
  });

  it('reconciles an unlinked local attempt by its stable Wompi reference', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            {
              id: 'wompi-transaction-1',
              reference: 'store-stable-reference',
              created_at: '2026-12-02T10:00:00.000Z',
              amount_in_cents: 2_005_950,
              currency: 'COP',
              status: 'PENDING',
            },
          ],
        }),
        { status: 200 },
      ),
    );
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('prv_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);

    await expect(
      client.getTransactionByReference('store-stable-reference'),
    ).resolves.toEqual(
      expect.objectContaining({
        id: 'wompi-transaction-1',
        reference: 'store-stable-reference',
        amountInCents: 2_005_950,
        status: 'PENDING',
      }),
    );
    expect(fetch.mock.calls[0]?.[0]).toBe(
      'https://sandbox.wompi.co/v1/transactions?reference=store-stable-reference',
    );
  });
});
