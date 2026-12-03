import { Delivery, DeliveryStatus } from './delivery.entity';

export interface DeliveryQuery {
  page: number;
  limit: number;
  status?: DeliveryStatus;
}

export interface PaginatedDeliveries {
  deliveries: Delivery[];
  total: number;
}

export interface DeliveryRepository {
  findAll(query: DeliveryQuery): Promise<PaginatedDeliveries>;
  findByTransactionId(transactionId: string): Promise<Delivery | null>;
  transitionStatus(
    transactionId: string,
    currentStatus: DeliveryStatus,
    nextStatus: DeliveryStatus,
  ): Promise<Delivery | null>;
}
