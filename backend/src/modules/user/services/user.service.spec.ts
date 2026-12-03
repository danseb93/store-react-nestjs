import { UserRepository } from '../domain/user.repository';
import { UserService } from './user.service';

describe('UserService', () => {
  let repository: jest.Mocked<UserRepository>;
  let service: UserService;

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    service = new UserService(repository);
  });

  it('normalizes profile identity before creating the user', async () => {
    await service.create({
      fullName: ' Alex Customer ',
      email: ' Alex.Customer@Example.com ',
      phoneNumber: '+57 300 123 4567',
      legalId: ' 1234567890 ',
      legalIdType: 'CC',
    });

    expect(repository.create.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({
        fullName: 'Alex Customer',
        email: 'alex.customer@example.com',
        legalId: '1234567890',
      }),
    );
    expect(repository.create.mock.calls[0]?.[0].id).toEqual(
      expect.any(String),
    );
  });
});
