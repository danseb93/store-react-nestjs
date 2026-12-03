import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  CheckoutProduct,
  CheckoutUser,
  CreateTransactionRecord,
  InsufficientStockError,
  ReserveTransactionResult,
  ShippingAddressRecord,
  TransactionRepository,
} from '../../domain/transaction.repository';
import {
  CustomerDataRecord,
  Transaction,
  TransactionStatus,
} from '../../domain/transaction.entity';

const TERMINAL_STATUSES = new Set<TransactionStatus>([
  'APPROVED',
  'DECLINED',
  'VOIDED',
  'ERROR',
  'EXPIRED',
]);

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
      throw new Error(`Unknown transaction status persisted: ${status}`);
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  );
}

function readShippingAddress(value: unknown): ShippingAddressRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Invalid shipping address persisted for transaction');
  }
  const address = value as Record<string, unknown>;
  const requiredFields = [
    'address_line_1',
    'country',
    'region',
    'city',
    'name',
    'phone_number',
    'postal_code',
  ] as const;
  for (const field of requiredFields) {
    if (typeof address[field] !== 'string') {
      throw new Error(`Invalid ${field} persisted for transaction`);
    }
  }
  if (
    address.address_line_2 !== undefined &&
    typeof address.address_line_2 !== 'string'
  ) {
    throw new Error('Invalid address_line_2 persisted for transaction');
  }

  return {
    addressLine1: address.address_line_1 as string,
    ...(typeof address.address_line_2 === 'string'
      ? { addressLine2: address.address_line_2 }
      : {}),
    country: address.country as 'CO',
    region: address.region as string,
    city: address.city as string,
    name: address.name as string,
    phoneNumber: address.phone_number as string,
    postalCode: address.postal_code as string,
  };
}

function readCustomerData(value: unknown): CustomerDataRecord | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid customer data persisted for transaction');
  }
  const data = value as Record<string, unknown>;
  if (
    typeof data.phone_number !== 'string' ||
    typeof data.full_name !== 'string' ||
    typeof data.legal_id !== 'string' ||
    typeof data.legal_id_type !== 'string'
  ) {
    throw new Error('Invalid customer data persisted for transaction');
  }
  return {
    phoneNumber: data.phone_number,
    fullName: data.full_name,
    legalId: data.legal_id,
    legalIdType: data.legal_id_type,
  };
}

@Injectable()
export class PrismaTransactionRepository implements TransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  findCheckoutProducts(ids: string[]): Promise<CheckoutProduct[]> {
    return this.prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, price: true, quantity: true },
    });
  }

  findUserById(id: string): Promise<CheckoutUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        legalId: true,
        legalIdType: true,
      },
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

  async reserveAndCreate(
    data: CreateTransactionRecord,
  ): Promise<ReserveTransactionResult> {
    try {
      const transaction = await this.prisma.$transaction(async (prisma) => {
        for (const item of data.items) {
          const reserved = await prisma.product.updateMany({
            where: {
              id: item.productId,
              quantity: { gte: item.quantity },
            },
            data: { quantity: { decrement: item.quantity } },
          });
          if (reserved.count !== 1) {
            throw new InsufficientStockError(item.productId);
          }
        }

        return prisma.transaction.create({
          data: {
            id: data.id,
            idempotencyKey: data.idempotencyKey,
            userId: data.userId,
            amountInCents: data.amountInCents,
            subtotalInCents: data.subtotalInCents,
            taxRate: data.taxRate,
            taxInCents: data.taxInCents,
            deliveryFeeInCents: data.deliveryFeeInCents,
            status: 'PENDING',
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
            customerData: {
              phone_number: data.customerData.phoneNumber,
              full_name: data.customerData.fullName,
              legal_id: data.customerData.legalId,
              legal_id_type: data.customerData.legalIdType,
            },
            items: { create: data.items },
          },
        });
      });

      return { transaction: this.toEntity(transaction), created: true };
    } catch (error: unknown) {
      if (error instanceof InsufficientStockError) {
        const previous = await this.findByIdempotencyKey(data.idempotencyKey);
        if (previous) {
          return { transaction: previous, created: false };
        }
        throw error;
      }
      if (!isUniqueConstraintError(error)) {
        throw error;
      }

      const previous = await this.findByIdempotencyKey(data.idempotencyKey);
      if (!previous) {
        throw error;
      }
      return { transaction: previous, created: false };
    }
  }

  async attachWompiTransaction(
    id: string,
    wompiTransactionId: string,
    status: TransactionStatus,
    statusMessage: string | null,
    redirectUrl: string | null,
  ): Promise<Transaction> {
    await this.prisma.transaction.update({
      where: { id },
      data: {
        wompiTransactionId,
        statusMessage,
        redirectUrl,
      },
    });

    return this.updateStatus(id, status, statusMessage);
  }

  async updateStatus(
    id: string,
    status: TransactionStatus,
    statusMessage: string | null,
  ): Promise<Transaction> {
    const updated = await this.prisma.$transaction(async (prisma) => {
      const current = await prisma.transaction.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!current) {
        throw new Error(`Transaction ${id} disappeared during reconciliation`);
      }

      const currentStatus = parseStatus(current.status);
      if (TERMINAL_STATUSES.has(currentStatus)) {
        return current;
      }

      const changed = await prisma.transaction.updateMany({
        where: {
          id,
          status: { in: ['PENDING', 'PROCESSING'] },
        },
        data: { status, statusMessage },
      });
      if (changed.count !== 1) {
        return prisma.transaction.findUniqueOrThrow({
          where: { id },
          include: { items: true },
        });
      }

      if (status === 'APPROVED') {
        const address = readShippingAddress(current.shippingAddress);
        await prisma.delivery.upsert({
          where: { transactionId: id },
          create: {
            transactionId: id,
            customerEmail: current.customerEmail,
            recipientName: address.name,
            phoneNumber: address.phoneNumber,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2,
            country: address.country,
            region: address.region,
            city: address.city,
            postalCode: address.postalCode,
          },
          update: {},
        });
      } else if (TERMINAL_STATUSES.has(status)) {
        for (const item of current.items) {
          await prisma.product.updateMany({
            where: { id: item.productId },
            data: { quantity: { increment: item.quantity } },
          });
        }
      }

      return prisma.transaction.findUniqueOrThrow({
        where: { id },
        include: { items: true },
      });
    });

    return this.toEntity(updated);
  }

  private toEntity(record: {
    id: string;
    userId?: string | null;
    amountInCents: number;
    subtotalInCents: number;
    taxRate: number;
    taxInCents: number;
    deliveryFeeInCents: number;
    status: string;
    statusMessage: string | null;
    reference: string;
    currency: string;
    createdAt: Date;
    redirectUrl: string | null;
    wompiTransactionId: string | null;
    customerData: unknown;
  }): Transaction {
    return {
      id: record.id,
      userId: record.userId,
      amountInCents: record.amountInCents,
      subtotalInCents: record.subtotalInCents,
      taxRate: record.taxRate,
      taxInCents: record.taxInCents,
      deliveryFeeInCents: record.deliveryFeeInCents,
      status: parseStatus(record.status),
      reference: record.reference,
      currency: record.currency,
      createdAt: record.createdAt,
      redirectUrl: record.redirectUrl,
      wompiTransactionId: record.wompiTransactionId,
      customerData: readCustomerData(record.customerData),
      statusMessage: record.statusMessage,
    };
  }
}
