import { permissions, rolePermissions } from "../roles/permissions.schema";
import { roles } from "../roles/roles.schema";
import type { AppDatabase } from "./database";
export async function seedAuthorization(db: AppDatabase) {
  await db.insert(roles).values(["Customer", "Admin", "Super Admin"].map((name) => ({ name }))).onConflictDoNothing();
  const allRoles = await db.select({ id: roles.id, name: roles.name }).from(roles);
  const permissionKeys = ["categories.create", "categories.update", "categories.delete", "products.read", "products.create", "products.update", "products.delete", "orders.read", "orders.update", "orders.cancel", "orders.refund", "users.read", "users.update", "users.disable", "reviews.read", "reviews.moderate", "questions.read", "questions.moderate", "inventory.read", "inventory.adjust", "reports.read", "reports.export", "audit.read", "content.read", "content.update", "settings.read", "settings.update", "roles.read", "roles.manage"];
  await db.insert(permissions).values(permissionKeys.map((key) => ({ key }))).onConflictDoNothing();
  const allPermissions = await db.select({ id: permissions.id }).from(permissions);
  const adminRoleIds = allRoles.filter((role) => role.name === "Admin" || role.name === "Super Admin").map((role) => role.id);
  if (adminRoleIds.length && allPermissions.length) await db.insert(rolePermissions).values(adminRoleIds.flatMap((roleId) => allPermissions.map((permission) => ({ roleId, permissionId: permission.id })))).onConflictDoNothing();
}

