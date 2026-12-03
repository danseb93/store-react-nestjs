import { UserController } from './user.controller';
import type { CreateUserDto } from './dto/user.dto';
import type { UserService } from './services/user.service';

const user = {
  id: 'user-1',
  fullName: 'Alex Customer',
  email: 'alex.customer@example.com',
};

describe('UserController', () => {
  const service = {
    findAll: jest.fn().mockResolvedValue({ users: [user], total: 11 }),
    findByEmail: jest.fn().mockResolvedValue(user),
    findById: jest.fn().mockResolvedValue(user),
    create: jest.fn().mockResolvedValue(user),
    update: jest.fn().mockResolvedValue(user),
    remove: jest.fn().mockResolvedValue({ message: 'User deleted successfully' }),
  };
  const controller = new UserController(service as unknown as UserService);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns paginated profiles with the expected response envelope', async () => {
    await expect(
      controller.findAll({ page: 2, limit: 5 }),
    ).resolves.toEqual({
      statusCode: 200,
      success: true,
      message: 'Users retrieved successfully',
      data: [user],
      pagination: { page: 2, limit: 5, total: 11, totalPages: 3 },
    });
    expect(service.findAll.mock.calls[0]?.[0]).toEqual({
      page: 2,
      limit: 5,
    });
  });

  it('maps lookup, create, update, and delete operations to success responses', async () => {
    await expect(
      controller.findByEmail({ email: user.email }),
    ).resolves.toMatchObject({ statusCode: 200, data: user });
    await expect(controller.findById('user-1')).resolves.toMatchObject({
      statusCode: 200,
      data: user,
    });
    await expect(
      controller.create({
        fullName: user.fullName,
        email: user.email,
        phoneNumber: '+57 300 123 4567',
        legalId: '1234567890',
        legalIdType: 'CC',
      } satisfies CreateUserDto),
    ).resolves.toMatchObject({ statusCode: 201, data: user });
    await expect(
      controller.update('user-1', { fullName: 'Updated' }),
    ).resolves.toMatchObject({ statusCode: 200, data: user });
    await expect(controller.remove('user-1')).resolves.toEqual({
      statusCode: 200,
      success: true,
      message: 'User deleted successfully',
      data: null,
    });
  });

  it('propagates expected service failures to NestJS exception handling', async () => {
    const failure = new Error('profile not found');
    service.findById.mockRejectedValueOnce(failure);

    await expect(controller.findById('missing')).rejects.toBe(failure);
  });
});
