import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { eq } from "drizzle-orm";
import type { Request } from "express";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { rolePermissions, permissions } from "../roles/permissions.schema";
import { userRoles } from "../roles/roles.schema";
import { PERMISSION_KEY } from "./permission.decorator";
import { hasRequiredPermission } from "./permission-rules";

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, @Inject(DATABASE) private readonly db: AppDatabase) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: { sub?: string } }>();
    const userId = request.user?.sub;
    if (!userId) throw new ForbiddenException("دسترسی مجاز نیست");

    const assigned = await this.db
      .select({ key: permissions.key })
      .from(userRoles)
      .innerJoin(rolePermissions, eq(userRoles.roleId, rolePermissions.roleId))
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(userRoles.userId, userId));

    if (!hasRequiredPermission(assigned.map(({ key }) => key), required)) {
      throw new ForbiddenException("دسترسی مجاز نیست");
    }
    return true;
  }
}
