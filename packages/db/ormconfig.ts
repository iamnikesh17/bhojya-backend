import "reflect-metadata";
import { config as envConfig } from "dotenv";
import { DataSource, DataSourceOptions } from "typeorm";
import { Entities } from "./src/entities"; // source, not dist — ts-node reads it live
envConfig({ path: "../../.env" });

const config: DataSourceOptions = {
  type: "postgres",
  url: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true",
  logging: process.env.DATABASE_LOGGING === "true",
  synchronize: false,
  entities: Entities,
  migrations: ["./src/migration/*.ts"],
  migrationsTransactionMode: "each",
};

export default new DataSource(config);
