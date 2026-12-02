import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Paths, SecurityRequirement } from './swagger.interfaces';
import basicAuth from 'express-basic-auth';
import { ConfigService } from '@nestjs/config';
import { RequestHandler, Request, Response } from 'express';

// Definir el tipo de la función basicAuth
type BasicAuthFunction = (config: {
  challenge: boolean;
  users: Record<string, string>;
}) => RequestHandler;

export function setupSwagger(app: INestApplication) {
  const configService = app.get(ConfigService);
  const swaggerUser = configService.get<string>('SWAGGER_USER');
  const swaggerPassword = configService.get<string>('SWAGGER_PASSWORD');

  // Validar que las credenciales existan
  if (!swaggerUser || !swaggerPassword) {
    throw new Error('Swagger credentials not configured');
  }

  // Agregar autenticación básica para Swagger con tipo explícito
  app.use(
    ['/docs', '/docs-json'],
    (basicAuth as BasicAuthFunction)({
      challenge: true,
      users: {
        [swaggerUser]: swaggerPassword,
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Arazu')
    .setDescription(
      `
        🛒 Tienda E-commerce Demo | Catálogo de Productos y Simulación de Pago

Plataforma interactiva de pruebas para explorar catálogo de productos,
añadir artículos al carrito y experimentar una simulación completa del proceso
de checkout e integración con pasarela de pago en modo sandbox.
     `,
    )
    .setVersion('1.0.0')
    .setContact(
      'Daniel Sebastian Rincon L',
      'https://founder.nahorallabs.com/',
      'daniel.seb93@gmail.com',
    )

    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Please enter token',
        in: 'header',
      },
      'bearer',
    )

    .addTag('App', 'General application endpoints and health checks')
    .addTag('Products', 'Product management and catalog')
    .addTag('Transactions', 'Transaction management and payment processing')

    .build();

  const document = SwaggerModule.createDocument(app, config);

  const paths = document.paths as Paths;

  for (const path of Object.values(paths)) {
    for (const method of Object.values(path)) {
      if (method) {
        if (
          !method.security ||
          !method.security.some((s: SecurityRequirement) => 'Public' in s)
        ) {
          method.security = [{ bearer: [] }];
        }
      }
    }
  }

  app.getHttpAdapter().get('/docs-json', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(document);
  });

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      defaultModelsExpandDepth: 2, // Mostrar esquemas expandidos
      defaultModelExpandDepth: 3, // Más detalle en los modelos
      displayRequestDuration: true,
      docExpansion: 'list',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
      tryItOutEnabled: true,
      supportedSubmitMethods: ['get', 'post', 'put', 'delete', 'patch'],
      displayOperationId: true,
      showMutatedRequest: true,
      urls: [
        {
          url: '/docs-json',
          name: 'OpenAPI JSON',
        },
      ],
    },
    customSiteTitle: 'Arazu API Documentation',
  });
}
