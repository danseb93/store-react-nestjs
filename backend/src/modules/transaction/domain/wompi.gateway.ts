import { CustomerDataRecord, TransactionStatus } from './transaction.entity';
import type { ShippingAddressRecord } from './transaction.repository';

export interface AcceptanceTerms {
  acceptanceToken: string;
  acceptanceUrl: string;
  personalDataAuthToken: string;
  personalDataAuthUrl: string;
  publicKey: string;
}

export interface WompiTransaction {
  id: string;
  reference: string;
  createdAt: Date;
  amountInCents: number;
  currency: string;
  status: TransactionStatus;
  statusMessage: string | null;
  redirectUrl: string | null;
}

export interface CreateWompiTransaction {
  acceptanceToken: string;
  acceptPersonalAuth: string;
  amountInCents: number;
  currency: 'COP';
  customerEmail: string;
  customerData: CustomerDataRecord;
  paymentMethod: {
    type: 'CARD';
    token: string;
    installments: number;
  };
  shippingAddress: ShippingAddressRecord;
  reference: string;
  signature: string;
}

export interface WompiGateway {
  getAcceptanceTerms(): Promise<AcceptanceTerms>;
  getTokenizationPublicKey(): Promise<string>;
  tokenizeEncryptedCard(payload: string): Promise<string>;
  createTransaction(data: CreateWompiTransaction): Promise<WompiTransaction>;
  getTransaction(id: string): Promise<WompiTransaction>;
  getTransactionByReference(
    reference: string,
  ): Promise<WompiTransaction | null>;
}
