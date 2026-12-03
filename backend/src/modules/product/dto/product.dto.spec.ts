import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateStockDto } from './product.dto';

describe('UpdateStockDto', () => {
  it.each([-1, 1.5])('rejects invalid quantity %s', async (quantity) => {
    const dto = plainToInstance(UpdateStockDto, { quantity });
    const errors = await validate(dto);

    expect(errors.some((error) => error.property === 'quantity')).toBe(true);
  });

  it('accepts zero quantity', async () => {
    const dto = plainToInstance(UpdateStockDto, { quantity: 0 });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });
});
