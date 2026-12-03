import { ConfigService } from '@nestjs/config';
import { WompiClientService } from './wompi-client.service';

describe('WompiClientService', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fetches the tokenization key from Wompi using the merchant public key', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({ data: { publicKey: 'wompi-encryption-key' } }),
        { status: 200 },
      ),
    );
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('pub_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);

    await expect(client.getTokenizationPublicKey()).resolves.toBe(
      'wompi-encryption-key',
    );
    expect(fetch).toHaveBeenCalledWith(
      'https://sandbox.wompi.co/v1/tokens/keys/tokenization',
      expect.objectContaining({
        headers: { Authorization: 'Bearer pub_test_example' },
      }),
    );
  });

  it('sends only the encrypted payload to Wompi card tokenization', async () => {
    const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data: { id: 'tok_test_123' } }), {
        status: 201,
      }),
    );
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('pub_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);
    const payload = 'encrypted-jwe-payload';

    await expect(client.tokenizeEncryptedCard(payload)).resolves.toBe(
      'tok_test_123',
    );
    expect(fetch).toHaveBeenCalledWith(
      'https://sandbox.wompi.co/v1/tokens/cards',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Authorization: 'Bearer pub_test_example',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ payload }),
      }),
    );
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

  it('maps rejected provider responses to a gateway error', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ error: 'declined' }), { status: 503 }),
    );
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('prv_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);

    await expect(client.getTransaction('provider-transaction')).rejects.toThrow(
      'Wompi request failed with status 503',
    );
  });

  it('surfaces Wompi validation details without returning card-number digits', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            type: 'INPUT_VALIDATION_ERROR',
            messages: {
              payload: ['Invalid encrypted card 4111 1111 1111 1111'],
            },
          },
        }),
        { status: 422 },
      ),
    );
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('pub_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);

    await expect(client.tokenizeEncryptedCard('encrypted-payload')).rejects.toThrow(
      'Wompi request failed with status 422: INPUT_VALIDATION_ERROR; payload: Invalid encrypted card [número omitido]',
    );
  });

  it('distinguishes a Wompi timeout from a general connection failure', async () => {
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('prv_test_example'),
    } as unknown as ConfigService;

    jest.spyOn(globalThis, 'fetch').mockRejectedValue(
      Object.assign(new Error('request timeout'), { name: 'TimeoutError' }),
    );
    await expect(
      new WompiClientService(configService).getTransaction('provider-transaction'),
    ).rejects.toThrow('Wompi request timed out');

    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
    await expect(
      new WompiClientService(configService).getTransaction('provider-transaction'),
    ).rejects.toThrow('Unable to connect to Wompi');
  });

  it('rejects malformed or unknown provider transaction data', async () => {
    const configService = {
      get: jest.fn().mockReturnValue('https://sandbox.wompi.co/v1'),
      getOrThrow: jest.fn().mockReturnValue('prv_test_example'),
    } as unknown as ConfigService;
    const client = new WompiClientService(configService);

    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('not json', { status: 200 }),
    );
    await expect(client.getTransaction('provider-transaction')).rejects.toThrow(
      'Wompi returned an invalid response',
    );

    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            id: 'provider-transaction',
            reference: 'store-reference',
            created_at: '2026-12-02T10:00:00.000Z',
            amount_in_cents: 5000,
            currency: 'COP',
            status: 'UNKNOWN',
          },
        }),
        { status: 200 },
      ),
    );
    await expect(client.getTransaction('provider-transaction')).rejects.toThrow(
      'Wompi returned an unknown transaction status',
    );
  });

  it('rejects ambiguous provider search results for a reference', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            { reference: 'store-reference' },
            { reference: 'store-reference' },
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
      client.getTransactionByReference('store-reference'),
    ).rejects.toThrow(
      'Wompi returned multiple transactions for the same reference',
    );
  });
});
