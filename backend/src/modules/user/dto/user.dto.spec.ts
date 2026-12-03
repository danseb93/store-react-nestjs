import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUserDto } from './user.dto';

const validPayload = {
  fullName: 'Alex Customer',
  email: 'alex.customer@example.com',
  phoneNumber: '+57 300 123 4567',
  legalId: '1234567890',
  legalIdType: 'CC',
};

describe('CreateUserDto', () => {
  it('accepts a valid customer profile', async () => {
    const dto = plainToInstance(CreateUserDto, validPayload);

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('rejects unsupported identification types and malformed emails', async () => {
    const dto = plainToInstance(CreateUserDto, {
      ...validPayload,
      email: 'not-an-email',
      legalIdType: 'OTHER',
    });

    const errors = await validate(dto);
    expect(errors.map((error) => error.property)).toEqual(
      expect.arrayContaining(['email', 'legalIdType']),
    );
  });
});
