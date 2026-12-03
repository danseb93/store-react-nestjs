import type { INestApplication } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import type { OpenAPIObject } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { setupSwagger } from './swagger.config';

describe('setupSwagger', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('protects the docs routes and serves the generated OpenAPI document', () => {
    const configService = {
      get: jest.fn((key: string) =>
        key === 'SWAGGER_USER' ? 'docs-user' : 'docs-password',
      ),
    };
    const route = jest.fn();
    const app = {
      get: jest.fn().mockReturnValue(configService),
      use: jest.fn(),
      getHttpAdapter: jest.fn().mockReturnValue({ get: route }),
    };
    const document = { openapi: '3.0.0' } as OpenAPIObject;
    jest.spyOn(SwaggerModule, 'createDocument').mockReturnValue(document);
    const setup = jest.spyOn(SwaggerModule, 'setup').mockImplementation();

    setupSwagger(app as unknown as INestApplication);

    expect(app.use.mock.calls[0]?.[0]).toEqual(['/docs', '/docs-json']);
    expect(app.use.mock.calls[0]?.[1]).toEqual(expect.any(Function));
    expect(route.mock.calls[0]?.[0]).toBe('/docs-json');
    expect(setup.mock.calls[0]?.[0]).toBe('docs');

    const response = {
      setHeader: jest.fn(),
      send: jest.fn(),
    };
    route.mock.calls[0]?.[1](
      {} as Request,
      response as unknown as Response,
    );
    expect(response.setHeader.mock.calls[0]).toEqual([
      'Content-Type',
      'application/json',
    ]);
    expect(response.send.mock.calls[0]?.[0]).toBe(document);
  });

  it('fails fast when either Swagger credential is missing', () => {
    const configService = {
      get: jest.fn((key: string) =>
        key === 'SWAGGER_USER' ? 'docs-user' : undefined,
      ),
    };
    const app = {
      get: jest.fn().mockReturnValue(configService),
      use: jest.fn(),
    };

    expect(() => setupSwagger(app as unknown as INestApplication)).toThrow(
      'Swagger credentials not configured',
    );
    expect(app.use.mock.calls).toHaveLength(0);
  });
});
