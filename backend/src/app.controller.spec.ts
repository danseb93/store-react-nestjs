import { AppController } from './app.controller';

describe('AppController', () => {
  it('returns a successful API health response', () => {
    expect(new AppController().getStatus()).toEqual({
      success: true,
      message: 'Operation completed successfully',
      statusCode: 200,
      data: null,
    });
  });
});
