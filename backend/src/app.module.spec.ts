import { MODULE_METADATA } from '@nestjs/common/constants';
import { AppController } from './app.controller';
import { AppModule } from './app.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { ProductModule } from './modules/product/product.module';
import { TransactionModule } from './modules/transaction/transaction.module';
import { UserModule } from './modules/user/user.module';
import { PrismaModule } from './prisma/prisma.module';

describe('AppModule composition', () => {
  it('wires the API feature modules and health controller', () => {
    const imports: unknown[] = Reflect.getMetadata(
      MODULE_METADATA.IMPORTS,
      AppModule,
    );
    const controllers: unknown[] = Reflect.getMetadata(
      MODULE_METADATA.CONTROLLERS,
      AppModule,
    );

    expect(imports).toEqual(
      expect.arrayContaining([
        PrismaModule,
        ProductModule,
        TransactionModule,
        UserModule,
        DeliveryModule,
      ]),
    );
    expect(controllers).toContain(AppController);
  });
});
