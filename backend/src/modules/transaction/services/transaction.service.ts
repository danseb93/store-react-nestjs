import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import {
  CreateTransactionDto,
  QuoteTransactionDto,
} from '../dto/transaction.dto';
import { Transaction } from '../domain/transaction.entity';
import { InsufficientStockError } from '../domain/transaction.repository';
import type {
  CreateTransactionRecord,
  ReserveTransactionResult,
  TransactionRepository,
} from '../domain/transaction.repository';
import type { WompiGateway, WompiTransaction } from '../domain/wompi.gateway';

interface CheckoutQuoteItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceInCents: number;
  lineTotalInCents: number;
}

interface CheckoutQuote {
  items: CheckoutQuoteItem[];
  subtotalInCents: number;
  taxRate: number;
  taxInCents: number;
  deliveryFeeInCents: number;
  amountInCents: number;
  currency: 'COP';
}

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);
  private readonly taxRate: number;
  private readonly deliveryFeeInCents: number;
  private readonly reservationTtlMs: number;

  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
    @Inject('WompiGateway')
    private readonly wompiGateway: WompiGateway,
    private readonly configService: ConfigService,
  ) {
    const taxRate = Number(
      this.configService.get<string>('CHECKOUT_TAX_RATE') ?? '0.19',
    );
    const deliveryFeeCop = Number(
      this.configService.get<string>('CHECKOUT_DELIVERY_FEE_COP') ?? '20000',
    );
    const reservationTtlMinutes = Number(
      this.configService.get<string>('CHECKOUT_RESERVATION_TTL_MINUTES') ??
        '30',
    );
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 1) {
      throw new Error('CHECKOUT_TAX_RATE must be a number between 0 and 1');
    }
    if (!Number.isSafeInteger(deliveryFeeCop) || deliveryFeeCop < 0) {
      throw new Error(
        'CHECKOUT_DELIVERY_FEE_COP must be a non-negative integer',
      );
    }
    if (!Number.isSafeInteger(deliveryFeeCop * 100)) {
      throw new Error('Configured delivery fee is too large');
    }
    if (
      !Number.isSafeInteger(reservationTtlMinutes) ||
      reservationTtlMinutes < 1 ||
      !Number.isSafeInteger(reservationTtlMinutes * 60_000)
    ) {
      throw new Error(
        'CHECKOUT_RESERVATION_TTL_MINUTES must be a positive integer',
      );
    }
    this.taxRate = taxRate;
    this.deliveryFeeInCents = deliveryFeeCop * 100;
    this.reservationTtlMs = reservationTtlMinutes * 60_000;
  }

  getAcceptanceTerms() {
    this.logger.log('Getting Wompi acceptance agreements');
    return this.wompiGateway.getAcceptanceTerms();
  }

  getTokenizationPublicKey() {
    this.logger.log('Getting Wompi tokenization public key');
    return this.wompiGateway.getTokenizationPublicKey();
  }

  tokenizeEncryptedCard(payload: string) {
    this.logger.log('Tokenizing encrypted card payload with Wompi');
    return this.wompiGateway.tokenizeEncryptedCard(payload);
  }

  async quote(dto: QuoteTransactionDto): Promise<CheckoutQuote> {
    const items = this.normalizeItems(dto.items);
    const products = await this.transactionRepository.findCheckoutProducts(
      items.map((item) => item.productId),
    );
    const productsById = new Map(
      products.map((product) => [product.id, product]),
    );
    const quoteItems: CheckoutQuoteItem[] = [];
    let subtotalInCents = 0;

    for (const item of items) {
      const product = productsById.get(item.productId);
      if (!product) {
        throw new NotFoundException(`Product ${item.productId} was not found`);
      }
      if (product.quantity < item.quantity) {
        throw new ConflictException(
          `Insufficient stock for product ${product.id}`,
        );
      }

      const unitPriceInCents = Math.round(product.price * 100);
      if (!Number.isSafeInteger(unitPriceInCents) || unitPriceInCents < 1) {
        throw new BadRequestException(
          `Product ${item.productId} has an invalid price`,
        );
      }

      const lineTotalInCents = unitPriceInCents * item.quantity;
      subtotalInCents += lineTotalInCents;
      if (
        !Number.isSafeInteger(lineTotalInCents) ||
        !Number.isSafeInteger(subtotalInCents)
      ) {
        throw new BadRequestException(
          'The calculated transaction amount is invalid',
        );
      }
      quoteItems.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPriceInCents,
        lineTotalInCents,
      });
    }

    const taxInCents = Math.round(subtotalInCents * this.taxRate);
    const amountInCents =
      subtotalInCents + taxInCents + this.deliveryFeeInCents;
    if (!Number.isSafeInteger(amountInCents)) {
      throw new BadRequestException(
        'The calculated transaction amount is invalid',
      );
    }

    return {
      items: quoteItems,
      subtotalInCents,
      taxRate: this.taxRate,
      taxInCents,
      deliveryFeeInCents: this.deliveryFeeInCents,
      amountInCents,
      currency: 'COP',
    };
  }

  async create(dto: CreateTransactionDto): Promise<Transaction> {
    this.logger.log('Creating transaction');

    if (!dto.acceptedTerms || !dto.acceptedPersonalData) {
      throw new BadRequestException(
        'Both Wompi privacy agreements must be explicitly accepted',
      );
    }

    const previous = await this.transactionRepository.findByIdempotencyKey(
      dto.idempotencyKey,
    );
    if (previous) {
      this.logger.log(
        'Reconciling existing transaction for idempotent request',
      );
      return this.reconcile(previous);
    }

    const user = await this.transactionRepository.findUserById(dto.userId);
    if (!user) {
      throw new NotFoundException(`User ${dto.userId} was not found`);
    }

    const quote = await this.quote(dto);
    if (dto.expectedAmountInCents !== quote.amountInCents) {
      throw new ConflictException(
        'The checkout total changed. Review the updated quote before paying.',
      );
    }

    const currency = 'COP';
    const reference = `store-${dto.idempotencyKey}`;
    const integritySecret = this.configService.getOrThrow<string>(
      'WOMPI_INTEGRITY_SECRET',
    );
    const signature = createHash('sha256')
      .update(`${reference}${quote.amountInCents}${currency}${integritySecret}`)
      .digest('hex');
    const shippingAddress = {
      addressLine1: dto.shippingAddress.addressLine.trim(),
      ...(dto.shippingAddress.deliveryInstructions?.trim()
        ? { addressLine2: dto.shippingAddress.deliveryInstructions.trim() }
        : {}),
      country: dto.shippingAddress.country,
      region: dto.shippingAddress.department.trim(),
      city: dto.shippingAddress.city.trim(),
      name: user.fullName.trim(),
      phoneNumber: user.phoneNumber.replace(/\D/g, ''),
      postalCode: dto.shippingAddress.postalCode.trim(),
    } satisfies CreateTransactionRecord['shippingAddress'];
    const customerData = {
      phoneNumber: user.phoneNumber.replace(/\D/g, ''),
      fullName: user.fullName.trim(),
      legalId: user.legalId.trim(),
      legalIdType: user.legalIdType,
    };
    const record: CreateTransactionRecord = {
      id: dto.idempotencyKey,
      idempotencyKey: dto.idempotencyKey,
      userId: user.id,
      amountInCents: quote.amountInCents,
      subtotalInCents: quote.subtotalInCents,
      taxRate: quote.taxRate,
      taxInCents: quote.taxInCents,
      deliveryFeeInCents: quote.deliveryFeeInCents,
      reference,
      customerEmail: user.email,
      customerData,
      currency,
      installments: dto.installments,
      shippingAddress,
      items: quote.items,
    };

    let reservation: ReserveTransactionResult;
    try {
      reservation = await this.transactionRepository.reserveAndCreate(record);
    } catch (error: unknown) {
      if (error instanceof InsufficientStockError) {
        throw new ConflictException(
          `Insufficient stock for product ${error.productId}`,
        );
      }
      throw error;
    }

    if (!reservation.created) {
      return this.reconcile(reservation.transaction);
    }

    const wompiTransaction = await this.wompiGateway.createTransaction({
      acceptanceToken: dto.acceptanceToken,
      acceptPersonalAuth: dto.acceptPersonalAuth,
      amountInCents: quote.amountInCents,
      currency,
      customerEmail: user.email,
      customerData,
      paymentMethod: {
        type: 'CARD',
        token: dto.cardToken,
        installments: dto.installments,
      },
      shippingAddress,
      reference,
      signature,
    });

    this.assertProviderTransaction(wompiTransaction, reservation.transaction);
    return this.transactionRepository.attachWompiTransaction(
      reservation.transaction.id,
      wompiTransaction.id,
      wompiTransaction.status,
      wompiTransaction.statusMessage,
      wompiTransaction.redirectUrl,
    );
  }

  async findById(id: string): Promise<Transaction> {
    this.logger.log(`Getting transaction with id: ${id}`);
    const storedTransaction = await this.transactionRepository.findById(id);
    if (!storedTransaction) {
      this.logger.warn(`Transaction not found with id: ${id}`);
      throw new NotFoundException(`Transaction ${id} was not found`);
    }

    return this.reconcile(storedTransaction);
  }

  private normalizeItems(
    items: QuoteTransactionDto['items'],
  ): Array<{ productId: string; quantity: number }> {
    const quantities = new Map<string, number>();
    for (const item of items) {
      const quantity = (quantities.get(item.productId) ?? 0) + item.quantity;
      if (!Number.isSafeInteger(quantity)) {
        throw new BadRequestException('The requested quantity is invalid');
      }
      quantities.set(item.productId, quantity);
    }
    return [...quantities].map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  }

  private async reconcile(stored: Transaction): Promise<Transaction> {
    const current = stored.wompiTransactionId
      ? await this.wompiGateway.getTransaction(stored.wompiTransactionId)
      : await this.wompiGateway.getTransactionByReference(stored.reference);
    if (!current) {
      if (
        (stored.status === 'PENDING' || stored.status === 'PROCESSING') &&
        Date.now() - stored.createdAt.getTime() >= this.reservationTtlMs
      ) {
        return this.transactionRepository.updateStatus(
          stored.id,
          'EXPIRED',
          'La reserva de inventario expiró y fue liberada.',
        );
      }
      return stored;
    }

    this.assertProviderTransaction(current, stored);
    if (!stored.wompiTransactionId) {
      return this.transactionRepository.attachWompiTransaction(
        stored.id,
        current.id,
        current.status,
        current.statusMessage,
        current.redirectUrl,
      );
    }

    return this.transactionRepository.updateStatus(
      stored.id,
      current.status,
      current.statusMessage,
    );
  }

  private assertProviderTransaction(
    provider: WompiTransaction,
    stored: Transaction,
  ): void {
    if (
      provider.reference !== stored.reference ||
      provider.amountInCents !== stored.amountInCents ||
      provider.currency !== stored.currency
    ) {
      throw new BadRequestException(
        'Wompi transaction details do not match the stored checkout',
      );
    }
  }
}
