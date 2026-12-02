import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  CheckoutProduct,
  CreateTransactionRecord,
  TransactionRepository,
} from '../../domain/transaction.repository';
import {
  Transaction,
  TransactionStatus,
} from '../../domain/transaction.entity';

function parseStatus(status: string): TransactionStatus {
  switch (status) {
    case 'PENDING':
    case 'APPROVED':
    case 'DECLINED':
    case 'VOIDED':
    case 'ERROR':
    case 'PROCESSING':
      return status;
    default:
      throw new Error(`Unknown transaction status persisted: ${status}`);
  }
}

@Injectable()
export class PrismaTransactionRepository implements TransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  findCheckoutProducts(ids: string[]): Promise<CheckoutProduct[]> {
    return this.prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, price: true },
    });
  }

  async findByIdempotencyKey(key: string): Promise<Transaction | null> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { idempotencyKey: key },
    });

    return transaction ? this.toEntity(transaction) : null;
  }

  async findById(id: string): Promise<Transaction | null> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
    });

    return transaction ? this.toEntity(transaction) : null;
  }

  async create(data: CreateTransactionRecord): Promise<Transaction> {
    const transaction = await this.prisma.transaction.create({
      data: {
        id: data.id,
        idempotencyKey: data.idempotencyKey,
        amountInCents: data.amountInCents,
        status: data.status,
        reference: data.reference,
        customerEmail: data.customerEmail,
        currency: data.currency,
        paymentMethodType: 'CARD',
        paymentMethod: { type: 'CARD', installments: data.installments },
        shippingAddress: {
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
        createdAt: data.createdAt,
        redirectUrl: data.redirectUrl,
      },
    });

    return this.toEntity(transaction);
  }

  async updateStatus(
    id: string,
    status: TransactionStatus,
    statusMessage: string | null,
  ): Promise<Transaction> {
    const transaction = await this.prisma.transaction.update({
      where: { id },
      data: { status },
    });

    return {
      id: transaction.id,
      amountInCents: transaction.amountInCents,
      status,
      reference: transaction.reference,
      currency: transaction.currency,
      createdAt: transaction.createdAt,
      redirectUrl: transaction.redirectUrl,
      statusMessage,
    };
  }

  private toEntity(record: {
    id: string;
    amountInCents: number;
    status: string;
    reference: string;
    currency: string;
    createdAt: Date;
    redirectUrl: string | null;
  }): Transaction {
    return {
      id: record.id,
      amountInCents: record.amountInCents,
      status: parseStatus(record.status),
      reference: record.reference,
      currency: record.currency,
      createdAt: record.createdAt,
      redirectUrl: record.redirectUrl,
      statusMessage: null,
    };
  }
}
