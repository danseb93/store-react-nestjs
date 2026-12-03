export const DELIVERY_STATUSES = [
  'READY',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export class Delivery {
  id!: string;
  transactionId!: string;
  status!: DeliveryStatus;
  customerEmail!: string;
  recipientName!: string;
  phoneNumber!: string;
  addressLine1!: string;
  addressLine2?: string | null;
  country!: string;
  region!: string;
  city!: string;
  postalCode!: string;
  createdAt!: Date;
}
