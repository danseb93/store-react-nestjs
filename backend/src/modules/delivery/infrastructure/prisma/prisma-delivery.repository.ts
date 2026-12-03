import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import { Delivery, DeliveryStatus } from '../../domain/delivery.entity';
import {
  DeliveryQuery,
  DeliveryRepository,
  PaginatedDeliveries,
} from '../../domain/delivery.repository';

@Injectable()
export class PrismaDeliveryRepository implements DeliveryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({
    page,
    limit,
    status,
  }: DeliveryQuery): Promise<PaginatedDeliveries> {
    const where = status ? { status } : {};
    const [deliveries, total] = await Promise.all([
      this.prisma.delivery.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.delivery.count({ where }),
    ]);
    return { deliveries: deliveries as Delivery[], total };
  }

  async findByTransactionId(transactionId: string): Promise<Delivery | null> {
    return (await this.prisma.delivery.findUnique({
      where: { transactionId },
    })) as Delivery | null;
  }

  async transitionStatus(
    transactionId: string,
    currentStatus: DeliveryStatus,
    nextStatus: DeliveryStatus,
  ): Promise<Delivery | null> {
    return this.prisma.$transaction(async (prisma) => {
      const changed = await prisma.delivery.updateMany({
        where: { transactionId, status: currentStatus },
        data: { status: nextStatus },
      });
      if (changed.count !== 1) return null;

      const delivery = await prisma.delivery.findUnique({
        where: { transactionId },
      });
      if (!delivery) {
        throw new Error(
          `Delivery for transaction ${transactionId} disappeared after status update`,
        );
      }
      return delivery as Delivery;
    });
  }
}
