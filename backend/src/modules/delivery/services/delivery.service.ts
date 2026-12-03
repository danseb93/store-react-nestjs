import {
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Delivery, DeliveryStatus } from '../domain/delivery.entity';
import type {
  DeliveryQuery,
  DeliveryRepository,
} from '../domain/delivery.repository';

const NEXT_STATUSES: Record<DeliveryStatus, DeliveryStatus[]> = {
  READY: ['PREPARING', 'CANCELLED'],
  PREPARING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

function isRecordNotFoundError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025';
}

@Injectable()
export class DeliveryService {
  private readonly logger = new Logger(DeliveryService.name);

  constructor(
    @Inject('DeliveryRepository')
    private readonly deliveryRepository: DeliveryRepository,
  ) {}

  findAll(query: DeliveryQuery) {
    this.logger.log('Getting deliveries');
    return this.deliveryRepository.findAll(query);
  }

  async findByTransactionId(transactionId: string) {
    const delivery =
      await this.deliveryRepository.findByTransactionId(transactionId);
    if (!delivery) {
      throw new NotFoundException(
        `No delivery exists for transaction ${transactionId}`,
      );
    }
    return delivery;
  }

  async updateStatus(transactionId: string, status: DeliveryStatus) {
    const current: Delivery =
      await this.findByTransactionId(transactionId);
    if (current.status === status) return current;
    if (!NEXT_STATUSES[current.status].includes(status)) {
      throw new ConflictException(
        `Delivery cannot move from ${current.status} to ${status}`,
      );
    }
    try {
      const updated = await this.deliveryRepository.transitionStatus(
        transactionId,
        current.status,
        status,
      );
      if (updated) return updated;

      const latest = await this.findByTransactionId(transactionId);
      if (latest.status === status) return latest;
      throw new ConflictException(
        `Delivery status changed concurrently to ${latest.status}`,
      );
    } catch (error: unknown) {
      if (isRecordNotFoundError(error)) {
        throw new NotFoundException(
          `No delivery exists for transaction ${transactionId}`,
        );
      }
      throw error;
    }
  }
}
