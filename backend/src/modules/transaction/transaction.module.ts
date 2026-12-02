import { Module } from '@nestjs/common';
import { PrismaTransactionRepository } from './infrastructure/prisma/prisma-transaction.repository';
import { WompiClientService } from './infrastructure/wompi/wompi-client.service';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './services/transaction.service';

@Module({
  controllers: [TransactionController],
  providers: [
    TransactionService,
    WompiClientService,
    {
      provide: 'TransactionRepository',
      useClass: PrismaTransactionRepository,
    },
    {
      provide: 'WompiGateway',
      useExisting: WompiClientService,
    },
  ],
})
export class TransactionModule {}
