import type { MigrationConfig } from "drizzle-orm/migrator";

process.loadEnvFile()

const migrationonfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

export type DBConfig = {
  migrationConfig: MigrationConfig;
  url: string;
}

export type APIConfig = {
  fileServerHits: number;
  port: number;
  platform: string;
  secret: string;
  polkaKey: string;
};

export type Config = {
  db: DBConfig;
  api: APIConfig
}

export const config: Config = {
    db: {
      migrationConfig: migrationonfig,
      url: envOrThrow("DB_URL"),
    },
    api: {
      fileServerHits: 0,
      port: 8080,
      platform: envOrThrow("PLATFORM"),
      secret: envOrThrow("SECRET"),
      polkaKey: envOrThrow("POLKA_KEY")
    }
}

function envOrThrow(key: string) {
  const value = process.env[key]
  if (value === undefined) {
    throw Error("Invalid key!")
  }
  return value
}