import { Global, Module } from "@nestjs/common";
import { Pool } from "pg";
import { environmentSchema } from "@khatoon/shared";
import { DatabaseLifecycle } from "./database-lifecycle";
import { createDatabase, type AppDatabase } from "./database";
export const DATABASE = Symbol("DATABASE");
@Global()
@Module({
  providers: [
    DatabaseLifecycle,
    { provide: DATABASE, useFactory: (): AppDatabase => { const env = environmentSchema.parse(process.env); return createDatabase(new Pool({ connectionString: env.DATABASE_URL })); } },
  ],
  exports: [DATABASE],
})
export class DatabaseModule {}
