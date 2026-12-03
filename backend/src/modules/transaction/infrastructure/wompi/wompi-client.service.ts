import {
  BadGatewayException,
  GatewayTimeoutException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AcceptanceTerms,
  CreateWompiTransaction,
  WompiGateway,
  WompiTransaction,
} from '../../domain/wompi.gateway';
import { TransactionStatus } from '../../domain/transaction.entity';

function parseStatus(status: string): TransactionStatus {
  switch (status) {
    case 'PENDING':
    case 'APPROVED':
    case 'DECLINED':
    case 'VOIDED':
    case 'ERROR':
    case 'PROCESSING':
    case 'EXPIRED':
      return status;
    default:
      throw new BadGatewayException(
        'Wompi returned an unknown transaction status',
      );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Injectable()
export class WompiClientService implements WompiGateway {
  private readonly logger = new Logger(WompiClientService.name);
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = (
      this.configService.get<string>('WOMPI_API_BASE_URL') ??
      'https://sandbox.wompi.co/v1'
    ).replace(/\/+$/, '');
  }

  async getAcceptanceTerms(): Promise<AcceptanceTerms> {
    const publicKey = this.configService.getOrThrow<string>('WOMPI_PUBLIC_KEY');
    const payload = await this.request('/merchants/info', {
      headers: { 'x-merchant-public-key': publicKey },
    });
    const data = this.readRecord(payload, 'merchant response').data;
    const merchant = this.readRecord(data, 'merchant data');
    const acceptance = this.readRecord(
      merchant.presigned_acceptance,
      'presigned acceptance',
    );
    const personalAuth = this.readRecord(
      merchant.presigned_personal_data_auth,
      'presigned personal data authorization',
    );

    return {
      acceptanceToken: this.readString(
        acceptance.acceptance_token,
        'acceptance token',
      ),
      acceptanceUrl: this.readString(acceptance.permalink, 'acceptance URL'),
      personalDataAuthToken: this.readString(
        personalAuth.acceptance_token,
        'personal data authorization token',
      ),
      personalDataAuthUrl: this.readString(
        personalAuth.permalink,
        'personal data authorization URL',
      ),
    };
  }

  async getTokenizationPublicKey(): Promise<string> {
    const publicKey = this.configService.getOrThrow<string>('WOMPI_PUBLIC_KEY');
    const payload = await this.request('/tokens/keys/tokenization', {
      headers: { Authorization: `Bearer ${publicKey}` },
    });
    const data = this.readRecord(
      this.readRecord(payload, 'tokenization key response').data,
      'tokenization key data',
    );

    return this.readString(data.publicKey, 'tokenization public key');
  }

  async tokenizeEncryptedCard(payload: string): Promise<string> {
    const publicKey = this.configService.getOrThrow<string>('WOMPI_PUBLIC_KEY');
    const response = await this.request('/tokens/cards', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${publicKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ payload }),
    });
    const data = this.readRecord(
      this.readRecord(response, 'tokenization response').data,
      'tokenization data',
    );

    return this.readString(data.id, 'card token');
  }

  async createTransaction(
    data: CreateWompiTransaction,
  ): Promise<WompiTransaction> {
    const privateKey =
      this.configService.getOrThrow<string>('WOMPI_PRIVATE_KEY');
    const payload = await this.request('/transactions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${privateKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        acceptance_token: data.acceptanceToken,
        accept_personal_auth: data.acceptPersonalAuth,
        amount_in_cents: data.amountInCents,
        currency: data.currency,
        customer_email: data.customerEmail,
        customer_data: {
          phone_number: data.customerData.phoneNumber,
          full_name: data.customerData.fullName,
          legal_id: data.customerData.legalId,
          legal_id_type: data.customerData.legalIdType,
        },
        payment_method: data.paymentMethod,
        payment_method_type: 'CARD',
        shipping_address: {
          address_line_1: data.shippingAddress.addressLine1,
          ...(data.shippingAddress.addressLine2
            ? { address_line_2: data.shippingAddress.addressLine2 }
            : {}),
          country: data.shippingAddress.country,
          region: data.shippingAddress.region,
          city: data.shippingAddress.city,
          name: data.shippingAddress.name,
          phone_number: data.shippingAddress.phoneNumber,
          postal_code: data.shippingAddress.postalCode,
        },
        reference: data.reference,
        signature: data.signature,
      }),
    });

    return this.readTransaction(payload);
  }

  async getTransaction(id: string): Promise<WompiTransaction> {
    const privateKey =
      this.configService.getOrThrow<string>('WOMPI_PRIVATE_KEY');
    const payload = await this.request(
      `/transactions/${encodeURIComponent(id)}`,
      { headers: { Authorization: `Bearer ${privateKey}` } },
    );

    return this.readTransaction(payload);
  }

  async getTransactionByReference(
    reference: string,
  ): Promise<WompiTransaction | null> {
    const privateKey =
      this.configService.getOrThrow<string>('WOMPI_PRIVATE_KEY');
    const payload = await this.request(
      `/transactions?reference=${encodeURIComponent(reference)}`,
      { headers: { Authorization: `Bearer ${privateKey}` } },
    );
    const data = this.readRecord(payload, 'transaction search response').data;
    if (!Array.isArray(data)) {
      throw new BadGatewayException(
        'Wompi returned invalid transaction search results',
      );
    }

    const matches = data.filter(
      (transaction): transaction is Record<string, unknown> =>
        typeof transaction === 'object' &&
        transaction !== null &&
        !Array.isArray(transaction) &&
        transaction.reference === reference,
    );
    if (matches.length > 1) {
      throw new BadGatewayException(
        'Wompi returned multiple transactions for the same reference',
      );
    }

    return matches[0] ? this.readTransaction({ data: matches[0] }) : null;
  }

  private async request(path: string, init: RequestInit): Promise<unknown> {
    const method = init.method ?? 'GET';
    this.logger.log(`Requesting Wompi ${method} ${path}`);

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        this.logger.error(`Wompi request timed out: ${method} ${path}`);
        throw new GatewayTimeoutException('Wompi request timed out');
      }

      this.logger.error(`Unable to connect to Wompi: ${method} ${path}`);
      throw new BadGatewayException('Unable to connect to Wompi');
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      this.logger.error(
        `Wompi returned an invalid response: ${method} ${path} (HTTP ${response.status})`,
      );
      throw new BadGatewayException('Wompi returned an invalid response');
    }

    if (!response.ok) {
      const details = this.describeProviderError(payload);
      this.logger.error(
        `Wompi request failed: ${method} ${path} (HTTP ${response.status})${
          details ? `: ${details}` : ''
        }`,
      );
      throw new BadGatewayException(
        `Wompi request failed with status ${response.status}${
          details ? `: ${details}` : ''
        }`,
      );
    }

    this.logger.log(
      `Wompi request succeeded: ${method} ${path} (HTTP ${response.status})`,
    );
    return payload;
  }

  private describeProviderError(payload: unknown): string | undefined {
    if (!isRecord(payload) || !isRecord(payload.error)) return undefined;

    const error = payload.error;
    const details: string[] = [];
    if (
      typeof error.type === 'string' &&
      /^[A-Z0-9_]{1,80}$/.test(error.type)
    ) {
      details.push(error.type);
    }

    if (typeof error.reason === 'string') {
      details.push(this.sanitizeProviderMessage(error.reason));
    }

    if (isRecord(error.messages)) {
      for (const [field, messages] of Object.entries(error.messages).slice(
        0,
        5,
      )) {
        if (!/^[a-zA-Z0-9_.-]{1,60}$/.test(field)) continue;
        const values = Array.isArray(messages)
          ? messages.filter((message): message is string => typeof message === 'string')
          : typeof messages === 'string'
            ? [messages]
            : [];
        for (const message of values.slice(0, 2)) {
          details.push(
            `${field}: ${this.sanitizeProviderMessage(message)}`,
          );
        }
      }
    }

    return details.length ? details.join('; ').slice(0, 500) : undefined;
  }

  private sanitizeProviderMessage(message: string): string {
    return message
      .replace(/\d(?:[ -]?\d){11,18}/g, '[número omitido]')
      .replace(/\b\d{3,4}\b/g, '[dato omitido]')
      .replace(/[\r\n\t]+/g, ' ')
      .slice(0, 180);
  }

  private readTransaction(payload: unknown): WompiTransaction {
    const data = this.readRecord(
      this.readRecord(payload, 'transaction response').data,
      'transaction data',
    );
    const status = parseStatus(
      this.readString(data.status, 'transaction status'),
    );

    const createdAt = new Date(
      this.readString(data.created_at, 'transaction creation time'),
    );
    if (Number.isNaN(createdAt.getTime())) {
      throw new BadGatewayException(
        'Wompi returned an invalid transaction creation time',
      );
    }

    return {
      id: this.readString(data.id, 'transaction ID'),
      reference: this.readString(data.reference, 'transaction reference'),
      createdAt,
      amountInCents: this.readNumber(
        data.amount_in_cents,
        'transaction amount',
      ),
      currency: this.readString(data.currency, 'transaction currency'),
      status,
      statusMessage:
        typeof data.status_message === 'string' ? data.status_message : null,
      redirectUrl:
        typeof data.redirect_url === 'string' ? data.redirect_url : null,
    };
  }

  private readRecord(value: unknown, field: string): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      throw new BadGatewayException(`Wompi returned invalid ${field}`);
    }

    return value as Record<string, unknown>;
  }

  private readString(value: unknown, field: string): string {
    if (typeof value !== 'string' || value.length === 0) {
      throw new BadGatewayException(`Wompi returned invalid ${field}`);
    }

    return value;
  }

  private readNumber(value: unknown, field: string): number {
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
      throw new BadGatewayException(`Wompi returned invalid ${field}`);
    }

    return value;
  }
}
