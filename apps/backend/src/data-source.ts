import "reflect-metadata";
import { config } from "dotenv";
import { join } from "path";
config({ path: join(process.cwd(), "../../.env") });

import { DataSource } from "typeorm";
import { Entities } from "@repo/db";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
  entities: [...Entities],
  migrations: [join(__dirname, "migrations/*.{ts,js}")],
  synchronize: false,
});
