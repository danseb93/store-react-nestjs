import { Module } from '@nestjs/common';
import { PrismaUserRepository } from './infrastructure/prisma/prisma-user.repository';
import { UserController } from './user.controller';
import { UserService } from './services/user.service';

@Module({
  controllers: [UserController],
  providers: [
    UserService,
    {
      provide: 'UserRepository',
      useClass: PrismaUserRepository,
    },
  ],
  exports: [UserService],
})
export class UserModule {}
