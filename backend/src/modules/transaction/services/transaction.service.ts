import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import { CreateTransactionDto } from '../dto/transaction.dto';
import { Transaction } from '../domain/transaction.entity';
import type {
  CreateTransactionRecord,
  TransactionRepository,
} from '../domain/transaction.repository';
import type { WompiGateway } from '../domain/wompi.gateway';

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);

  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
    @Inject('WompiGateway')
    private readonly wompiGateway: WompiGateway,
    private readonly configService: ConfigService,
  ) {}

  getAcceptanceTerms() {
    this.logger.log('Getting Wompi acceptance agreements');
    return this.wompiGateway.getAcceptanceTerms();
  }

  async create(dto: CreateTransactionDto): Promise<Transaction> {
    this.logger.log('Creating transaction');

    if (!dto.acceptedTerms || !dto.acceptedPersonalData) {
      this.logger.warn(
        'Transaction rejected because both Wompi agreements were not accepted',
      );
      throw new BadRequestException(
        'Both Wompi privacy agreements must be explicitly accepted',
      );
    }

    const previous = await this.transactionRepository.findByIdempotencyKey(
      dto.idempotencyKey,
    );
    if (previous) {
      this.logger.log('Returning existing transaction for idempotent request');
      return previous;
    }

    const products = await this.transactionRepository.findCheckoutProducts(
      dto.items.map(({ productId }) => productId),
    );
    const productsById = new Map(products.map((product) => [product.id, product]));
    let amountInCents = 0;

    for (const item of dto.items) {
      const product = productsById.get(item.productId);
      if (!product) {
        this.logger.warn(
          `Product not found during transaction creation: ${item.productId}`,
        );
        throw new NotFoundException(`Product ${item.productId} was not found`);
      }

      const unitPriceInCents = Math.round(product.price * 100);
      if (!Number.isSafeInteger(unitPriceInCents) || unitPriceInCents < 1) {
        throw new BadRequestException(
          `Product ${item.productId} has an invalid price`,
        );
      }

      amountInCents += unitPriceInCents * item.quantity;
      if (!Number.isSafeInteger(amountInCents)) {
        throw new BadRequestException('The calculated transaction amount is invalid');
      }
    }

    const currency = 'COP';
    const reference = `store-${dto.idempotencyKey}`;
    const integritySecret = this.configService.getOrThrow<string>(
      'WOMPI_INTEGRITY_SECRET',
    );
    const signature = createHash('sha256')
      .update(`${reference}${amountInCents}${currency}${integritySecret}`)
      .digest('hex');
    const shippingAddress = {
      addressLine1: dto.shippingAddress.addressLine.trim(),
      ...(dto.shippingAddress.deliveryInstructions?.trim()
        ? { addressLine2: dto.shippingAddress.deliveryInstructions.trim() }
        : {}),
      country: dto.shippingAddress.country,
      region: dto.shippingAddress.department.trim(),
      city: dto.shippingAddress.city.trim(),
      name: dto.shippingAddress.recipientName.trim(),
      phoneNumber: dto.shippingAddress.phone.replace(/\D/g, ''),
      postalCode: dto.shippingAddress.postalCode.trim(),
    } satisfies CreateTransactionRecord['shippingAddress'];
    const wompiTransaction = await this.wompiGateway.createTransaction({
      acceptanceToken: dto.acceptanceToken,
      acceptPersonalAuth: dto.acceptPersonalAuth,
      amountInCents,
      currency,
      customerEmail: dto.customerEmail,
      paymentMethod: {
        type: 'CARD',
        token: dto.cardToken,
        installments: dto.installments,
      },
      shippingAddress,
      reference,
      signature,
    });
    this.logger.log(
      `Wompi created transaction with status ${wompiTransaction.status}`,
    );

    const record: CreateTransactionRecord = {
      id: wompiTransaction.id,
      idempotencyKey: dto.idempotencyKey,
      amountInCents: wompiTransaction.amountInCents,
      status: wompiTransaction.status,
      reference: wompiTransaction.reference,
      customerEmail: dto.customerEmail,
      currency: wompiTransaction.currency,
      createdAt: wompiTransaction.createdAt,
      redirectUrl: wompiTransaction.redirectUrl,
      installments: dto.installments,
      shippingAddress,
    };

    const savedTransaction = await this.transactionRepository.create(record);
    this.logger.log(
      `Transaction saved with status ${savedTransaction.status}`,
    );
    return {
      id: savedTransaction.id,
      amountInCents: savedTransaction.amountInCents,
      status: savedTransaction.status,
      statusMessage: wompiTransaction.statusMessage,
      reference: savedTransaction.reference,
      currency: savedTransaction.currency,
      createdAt: savedTransaction.createdAt,
      redirectUrl: savedTransaction.redirectUrl,
    };
  }

  async findById(id: string): Promise<Transaction> {
    this.logger.log(`Getting transaction with id: ${id}`);
    const storedTransaction = await this.transactionRepository.findById(id);
    if (!storedTransaction) {
      this.logger.warn(`Transaction not found with id: ${id}`);
      throw new NotFoundException(`Transaction ${id} was not found`);
    }

    const currentTransaction = await this.wompiGateway.getTransaction(id);
    if (currentTransaction.status === storedTransaction.status) {
      return {
        id: storedTransaction.id,
        amountInCents: storedTransaction.amountInCents,
        status: storedTransaction.status,
        reference: storedTransaction.reference,
        currency: storedTransaction.currency,
        createdAt: storedTransaction.createdAt,
        statusMessage: currentTransaction.statusMessage,
        redirectUrl: currentTransaction.redirectUrl,
      };
    }

    this.logger.log(
      `Updating transaction ${id} status from ${storedTransaction.status} to ${currentTransaction.status}`,
    );
    return this.transactionRepository.updateStatus(
      id,
      currentTransaction.status,
      currentTransaction.statusMessage,
    );
  }
}
