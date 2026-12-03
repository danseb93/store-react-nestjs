import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { getAllowedCorsOrigins, setupCors } from "./cors.config";

describe("getAllowedCorsOrigins", () => {
  it("reads the singular CORS_ORIGIN variable used by the environment files", () => {
    const configService = {
      get: jest.fn((key: string) =>
        key === "CORS_ORIGIN"
          ? "http://localhost:5173, http://127.0.0.1:5173"
          : undefined,
      ),
    } as unknown as ConfigService;

    expect(getAllowedCorsOrigins(configService)).toEqual([
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ]);
  });

  it("keeps supporting the plural CORS_ORIGINS variable", () => {
    const configService = {
      get: jest.fn((key: string) =>
        key === "CORS_ORIGINS" ? "https://store.example" : undefined,
      ),
    } as unknown as ConfigService;

    expect(getAllowedCorsOrigins(configService)).toEqual([
      "https://store.example",
    ]);
  });

  it("uses safe local origins when configuration is absent or blank", () => {
    const configService = {
      get: jest.fn().mockReturnValue("  , "),
    } as unknown as ConfigService;

    expect(getAllowedCorsOrigins(configService)).toEqual([
      "http://localhost:3000",
      "http://localhost:5173",
      "http://localhost:8081",
      "http://127.0.0.1:5173",
    ]);
  });

  it("builds CORS middleware options and uses the configured max age", () => {
    const configService = {
      get: jest.fn((key: string) => {
        if (key === "CORS_ORIGIN") return "https://store.example";
        if (key === "CORS_MAX_AGE") return 900;
        return undefined;
      }),
    } as unknown as ConfigService;
    const app = {
      get: jest.fn().mockReturnValue(configService),
    };

    expect(setupCors(app as unknown as INestApplication)).toEqual(
      expect.objectContaining({
        origin: ["https://store.example"],
        credentials: true,
        maxAge: 900,
      }),
    );
  });
});
