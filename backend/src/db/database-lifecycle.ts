import { Injectable, Logger, OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { Pool } from "pg";
import { environmentSchema } from "@khatoon/shared";
import { createDatabase } from "./database";
import { seedAuthorization } from "./seed-authorization";
import { seedCatalog } from "../catalog/seed-catalog";
@Injectable()
export class DatabaseLifecycle implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseLifecycle.name);
  private readonly pool = new Pool({ connectionString: environmentSchema.parse(process.env).DATABASE_URL });
  async onModuleInit() {
    try { await this.pool.query("select 1"); this.logger.log("PostgreSQL connection established"); await seedAuthorization(createDatabase(this.pool)); }
    catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`PostgreSQL is unavailable or not migrated; database seeding failed: ${message}`, error instanceof Error ? error.stack : undefined);
      return;
    }
    try { await seedCatalog(createDatabase(this.pool)); }
    catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Catalog seeding failed: ${message}`, error instanceof Error ? error.stack : undefined);
    }
  }
  async onApplicationShutdown() { await this.pool.end(); }
}
