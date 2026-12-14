import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as inventorySchema from "./schema";
import * as usersSchema from "../users/users.schema";
import * as rolesSchema from "../roles/roles.schema";
import * as permissionsSchema from "../roles/permissions.schema";
import * as catalogSchema from "../catalog/catalog.schema";
const schema = { ...inventorySchema, ...usersSchema, ...rolesSchema, ...permissionsSchema, ...catalogSchema };
export type AppDatabase = ReturnType<typeof drizzle<typeof schema>>;
export function createDatabase(pool: Pool) { return drizzle(pool, { schema }); }
