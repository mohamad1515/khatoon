import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as inventorySchema from "./schema";
import * as usersSchema from "../users/users.schema";
import * as rolesSchema from "../roles/roles.schema";
import * as permissionsSchema from "../roles/permissions.schema";
import * as catalogSchema from "../catalog/catalog.schema";
import * as cartSchema from "../cart/cart.schema";
import * as ordersSchema from "../orders/orders.schema";
import * as authSessionSchema from "../auth/auth-session.schema";
import * as reviewsSchema from "../reviews/reviews.schema";
const schema = { ...inventorySchema, ...usersSchema, ...rolesSchema, ...permissionsSchema, ...catalogSchema, ...cartSchema, ...ordersSchema, ...authSessionSchema, ...reviewsSchema };
export type AppDatabase = ReturnType<typeof drizzle<typeof schema>>;
export function createDatabase(pool: Pool) { return drizzle(pool, { schema }); }
