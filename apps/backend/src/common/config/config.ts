import { plainToInstance } from "class-transformer";
import { validateSync } from "class-validator";
import { AppConfig } from "./config.type";

export function validateConfig(raw: Record<string, unknown>): AppConfig {
  const instance = plainToInstance(AppConfig, raw, {
    enableImplicitConversion: false,
  });
  const errors = validateSync(instance, { whitelist: true });
  if (errors.length) {
    throw new Error(
      "Config validation failed:\n" +
        errors.map((e) => e.toString()).join("\n"),
    );
  }
  return instance;
}
