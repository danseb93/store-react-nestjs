import {
  CustomerDataRecord,
  Transaction,
  TransactionStatus,
} from './transaction.entity';

export interface CheckoutProduct {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CheckoutUser {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  legalId: string;
  legalIdType: string;
}

export interface ShippingAddressRecord {
  addressLine1: string;
  addressLine2?: string;
  country: 'CO';
  region: string;
  city: string;
  name: string;
  phoneNumber: string;
  postalCode: string;
}

export interface CreateTransactionRecord {
  id: string;
  idempotencyKey: string;
  userId: string;
  amountInCents: number;
  subtotalInCents: number;
  taxRate: number;
  taxInCents: number;
  deliveryFeeInCents: number;
  reference: string;
  customerEmail: string;
  customerData: CustomerDataRecord;
  currency: string;
  installments: number;
  shippingAddress: ShippingAddressRecord;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPriceInCents: number;
    lineTotalInCents: number;
  }>;
}

export interface ReserveTransactionResult {
  transaction: Transaction;
  created: boolean;
}

export interface TransactionRepository {
  findCheckoutProducts(ids: string[]): Promise<CheckoutProduct[]>;
  findUserById(id: string): Promise<CheckoutUser | null>;
  findByIdempotencyKey(key: string): Promise<Transaction | null>;
  findById(id: string): Promise<Transaction | null>;
  reserveAndCreate(
    data: CreateTransactionRecord,
  ): Promise<ReserveTransactionResult>;
  attachWompiTransaction(
    id: string,
    transactionId: string,
    status: TransactionStatus,
    statusMessage: string | null,
    redirectUrl: string | null,
  ): Promise<Transaction>;
  updateStatus(
    id: string,
    status: TransactionStatus,
    statusMessage: string | null,
  ): Promise<Transaction>;
}

export class InsufficientStockError extends Error {
  constructor(readonly productId: string) {
    super(`Insufficient stock for product ${productId}`);
    this.name = 'InsufficientStockError';
  }
}
