import {
  BadRequestException,
  Inject,
  Injectable,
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
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepository: TransactionRepository,
    @Inject('WompiGateway')
    private readonly wompiGateway: WompiGateway,
    private readonly configService: ConfigService,
  ) {}

  getAcceptanceTerms() {
    return this.wompiGateway.getAcceptanceTerms();
  }

  async create(dto: CreateTransactionDto): Promise<Transaction> {
    if (!dto.acceptedTerms || !dto.acceptedPersonalData) {
      throw new BadRequestException(
        'Both Wompi privacy agreements must be explicitly accepted',
      );
    }

    const previous = await this.transactionRepository.findByIdempotencyKey(
      dto.idempotencyKey,
    );
    if (previous) {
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
      reference,
      signature,
    });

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
    };

    const savedTransaction = await this.transactionRepository.create(record);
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
    const storedTransaction = await this.transactionRepository.findById(id);
    if (!storedTransaction) {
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

    return this.transactionRepository.updateStatus(
      id,
      currentTransaction.status,
      currentTransaction.statusMessage,
    );
  }
}
