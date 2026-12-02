import { CorsOptions } from "@nestjs/common/interfaces/external/cors-options.interface";
import { ConfigService } from "@nestjs/config";
import { INestApplication } from "@nestjs/common";

export function getAllowedCorsOrigins(configService: ConfigService): string[] {
  const configuredOrigins = configService
    .get<string>("CORS_ORIGINS")
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return configuredOrigins?.length
    ? configuredOrigins
    : ["http://localhost:3000", "http://localhost:8081"];
}

export function setupCors(app: INestApplication) {
  const configService = app.get(ConfigService);

  const corsConfig: CorsOptions = {
    origin: getAllowedCorsOrigins(configService),
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Origin",
      "X-Requested-With",
      "Content-Type",
      "Accept",
      "Authorization",
      "Access-Control-Allow-Headers",
    ],
    credentials: true,
    exposedHeaders: ["Content-Disposition"],
    maxAge: configService.get<number>("CORS_MAX_AGE") || 3600,
  };

  return corsConfig;
}
