import { ConfigService } from "@nestjs/config";
import { getAllowedCorsOrigins } from "./cors.config";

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
});
