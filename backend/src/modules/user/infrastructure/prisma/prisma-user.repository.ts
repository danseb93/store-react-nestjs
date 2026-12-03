import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  CreateUserData,
  PaginatedUsers,
  UpdateUserData,
  UserPagination,
  UserRepository,
} from '../../domain/user.repository';
import { User } from '../../domain/user.entity';

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  );
}

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({
    page,
    limit,
    email,
    fullName,
  }: UserPagination): Promise<PaginatedUsers> {
    const where = {
      ...(email ? { email } : {}),
      ...(fullName
        ? { fullName: { contains: fullName, mode: 'insensitive' as const } }
        : {}),
    };
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { users: users as User[], total };
  }

  async findById(id: string): Promise<User | null> {
    return (await this.prisma.user.findUnique({ where: { id } })) as User | null;
  }

  async findByEmail(email: string): Promise<User | null> {
    return (await this.prisma.user.findUnique({ where: { email } })) as User | null;
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      return (await this.prisma.user.create({ data })) as User;
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    try {
      return (await this.prisma.user.update({ where: { id }, data })) as User;
    } catch (error: unknown) {
      if (isUniqueConstraintError(error)) {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }

  async delete(id: string): Promise<User> {
    return (await this.prisma.user.delete({ where: { id } })) as User;
  }
}
