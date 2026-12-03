import { Module } from '@nestjs/common';
import { PrismaDeliveryRepository } from './infrastructure/prisma/prisma-delivery.repository';
import { DeliveryController } from './delivery.controller';
import { DeliveryService } from './services/delivery.service';

@Module({
  controllers: [DeliveryController],
  providers: [
    DeliveryService,
    {
      provide: 'DeliveryRepository',
      useClass: PrismaDeliveryRepository,
    },
  ],
})
export class DeliveryModule {}
