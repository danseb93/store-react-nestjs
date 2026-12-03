import { ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import type {
  CreateUserData,
  UpdateUserData,
} from '../../domain/user.repository';
import { PrismaUserRepository } from './prisma-user.repository';

const user = {
  id: 'user-1',
  fullName: 'Alex Customer',
  email: 'alex.customer@example.com',
  phoneNumber: '+57 300 123 4567',
  legalId: '1234567890',
  legalIdType: 'CC',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

describe('PrismaUserRepository', () => {
  it('lists filtered users with pagination and descending creation order', async () => {
    const findMany = jest.fn().mockResolvedValue([user]);
    const count = jest.fn().mockResolvedValue(1);
    const repository = new PrismaUserRepository({
      user: { findMany, count },
    } as unknown as PrismaService);

    await expect(
      repository.findAll({
        page: 2,
        limit: 5,
        email: user.email,
        fullName: 'alex',
      }),
    ).resolves.toEqual({ users: [user], total: 1 });

    const where = {
      email: user.email,
      fullName: { contains: 'alex', mode: 'insensitive' },
    };
    expect(findMany.mock.calls[0]?.[0]).toEqual({
      where,
      skip: 5,
      take: 5,
      orderBy: { createdAt: 'desc' },
    });
    expect(count.mock.calls[0]?.[0]).toEqual({ where });
  });

  it('supports an unfiltered listing and propagates query errors', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const count = jest.fn().mockResolvedValue(0);
    const repository = new PrismaUserRepository({
      user: { findMany, count },
    } as unknown as PrismaService);

    await expect(
      repository.findAll({ page: 1, limit: 10 }),
    ).resolves.toEqual({ users: [], total: 0 });
    expect(findMany.mock.calls[0]?.[0].where).toEqual({});

    const failure = new Error('database unavailable');
    findMany.mockRejectedValue(failure);
    await expect(
      repository.findAll({ page: 1, limit: 10 }),
    ).rejects.toBe(failure);
  });

  it('looks up by ID or exact email and returns null for missing users', async () => {
    const findUnique = jest.fn()
      .mockResolvedValueOnce(user)
      .mockResolvedValueOnce(null);
    const repository = new PrismaUserRepository({
      user: { findUnique },
    } as unknown as PrismaService);

    await expect(repository.findById('user-1')).resolves.toEqual(user);
    await expect(repository.findByEmail(user.email)).resolves.toBeNull();
    expect(findUnique.mock.calls).toEqual([
      [{ where: { id: 'user-1' } }],
      [{ where: { email: user.email } }],
    ]);
  });

  it('creates, updates, and deletes with the expected Prisma arguments', async () => {
    const create = jest.fn().mockResolvedValue(user);
    const update = jest.fn().mockResolvedValue(user);
    const deleteUser = jest.fn().mockResolvedValue(user);
    const repository = new PrismaUserRepository({
      user: { create, update, delete: deleteUser },
    } as unknown as PrismaService);
    const createData = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      legalId: user.legalId,
      legalIdType: user.legalIdType,
    } satisfies CreateUserData;
    const updateData: UpdateUserData = { fullName: 'Updated' };

    await expect(repository.create(createData)).resolves.toEqual(user);
    await expect(
      repository.update('user-1', updateData),
    ).resolves.toEqual(user);
    await expect(repository.delete('user-1')).resolves.toEqual(user);

    expect(create.mock.calls[0]?.[0]).toEqual({ data: createData });
    expect(update.mock.calls[0]?.[0]).toEqual({
      where: { id: 'user-1' },
      data: updateData,
    });
    expect(deleteUser.mock.calls[0]?.[0]).toEqual({ where: { id: 'user-1' } });
  });

  it('maps unique-email collisions from create and update to conflict errors', async () => {
    const collision = { code: 'P2002' };
    const repository = new PrismaUserRepository({
      user: {
        create: jest.fn().mockRejectedValue(collision),
        update: jest.fn().mockRejectedValue(collision),
      },
    } as unknown as PrismaService);

    await expect(
      repository.create({
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        legalId: user.legalId,
        legalIdType: user.legalIdType,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    await expect(
      repository.update('user-1', { email: user.email }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
