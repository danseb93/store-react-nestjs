import { Transaction, TransactionStatus } from './transaction.entity';

export interface CheckoutProduct {
  id: string;
  price: number;
}

export interface ShippingAddressRecord {
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  department: string;
  deliveryInstructions: string;
}

export interface CreateTransactionRecord {
  id: string;
  idempotencyKey: string;
  amountInCents: number;
  status: string;
  reference: string;
  customerEmail: string;
  currency: string;
  createdAt: Date;
  redirectUrl: string | null;
  installments: number;
  shippingAddress: ShippingAddressRecord;
}

export interface TransactionRepository {
  findCheckoutProducts(ids: string[]): Promise<CheckoutProduct[]>;
  findByIdempotencyKey(key: string): Promise<Transaction | null>;
  findById(id: string): Promise<Transaction | null>;
  create(data: CreateTransactionRecord): Promise<Transaction>;
  updateStatus(
    id: string,
    status: TransactionStatus,
    statusMessage: string | null,
  ): Promise<Transaction>;
}
