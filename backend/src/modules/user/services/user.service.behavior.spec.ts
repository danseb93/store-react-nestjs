import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { UserRepository } from '../domain/user.repository';
import { UserService } from './user.service';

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

describe('UserService behavior', () => {
  let repository: jest.Mocked<UserRepository>;
  let service: UserService;

  beforeEach(() => {
    repository = {
      findAll: jest.fn().mockResolvedValue({ users: [], total: 0 }),
      findById: jest.fn().mockResolvedValue(user),
      findByEmail: jest.fn().mockResolvedValue(user),
      create: jest.fn().mockResolvedValue(user),
      update: jest.fn().mockResolvedValue(user),
      delete: jest.fn().mockResolvedValue(user),
    };
    service = new UserService(repository);
  });

  it('normalizes list and exact-email search filters', async () => {
    await service.findAll({
      page: 1,
      limit: 10,
      email: ' Alex.Customer@Example.com ',
    });
    await service.findByEmail('ALEX.CUSTOMER@EXAMPLE.COM');

    expect(repository.findAll.mock.calls[0]?.[0]).toEqual({
      page: 1,
      limit: 10,
      email: 'alex.customer@example.com',
    });
    expect(repository.findByEmail.mock.calls[0]?.[0]).toBe(
      'alex.customer@example.com',
    );
  });

  it('returns not found when an ID or email has no profile', async () => {
    repository.findById.mockResolvedValue(null);
    repository.findByEmail.mockResolvedValue(null);

    await expect(service.findById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(service.findByEmail('missing@example.com')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('normalizes only supplied fields when updating a profile', async () => {
    await service.update('user-1', {
      fullName: ' Alex Updated ',
      email: ' NEW@Example.com ',
      phoneNumber: ' +57 311 111 1111 ',
    });

    expect(repository.update.mock.calls[0]).toEqual([
      'user-1',
      {
        fullName: 'Alex Updated',
        email: 'new@example.com',
        phoneNumber: '+57 311 111 1111',
      },
    ]);
  });

  it('does not update a missing profile', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(
      service.update('missing', { fullName: 'Updated' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.update.mock.calls).toHaveLength(0);
  });

  it('maps Prisma races to expected HTTP errors and propagates other failures', async () => {
    repository.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', {
        code: 'P2025',
        clientVersion: '7.10.1',
      }),
    );
    await expect(
      service.update('user-1', { fullName: 'Updated' }),
    ).rejects.toBeInstanceOf(NotFoundException);

    repository.delete.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Record not found', {
        code: 'P2025',
        clientVersion: '7.10.1',
      }),
    );
    await expect(service.remove('user-1')).rejects.toBeInstanceOf(
      ConflictException,
    );

    const failure = new Error('database unavailable');
    repository.update.mockRejectedValue(failure);
    await expect(
      service.update('user-1', { fullName: 'Updated' }),
    ).rejects.toBe(failure);
  });

  it('deletes an existing profile and returns the confirmation message', async () => {
    await expect(service.remove('user-1')).resolves.toEqual({
      message: 'User deleted successfully',
    });
    expect(repository.delete.mock.calls[0]?.[0]).toBe('user-1');
  });
});
