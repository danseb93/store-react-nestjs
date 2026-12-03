export type TransactionStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'DECLINED'
  | 'VOIDED'
  | 'ERROR'
  | 'PROCESSING'
  | 'EXPIRED';

export interface CustomerDataRecord {
  phoneNumber: string;
  fullName: string;
  legalId: string;
  legalIdType: string;
}

export class Transaction {
  id!: string;
  userId?: string | null;
  amountInCents!: number;
  subtotalInCents!: number;
  taxRate!: number;
  taxInCents!: number;
  deliveryFeeInCents!: number;
  status!: TransactionStatus;
  statusMessage?: string | null;
  reference!: string;
  currency!: string;
  createdAt!: Date;
  redirectUrl?: string | null;
  wompiTransactionId?: string | null;
  customerData?: CustomerDataRecord;
}
