import { Inject, Injectable, UnauthorizedException, ConflictException, ServiceUnavailableException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { and, eq } from "drizzle-orm";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { users } from "../users/users.schema";
import { roles, userRoles } from "../roles/roles.schema";
import { hashPassword, verifyPassword } from "./password.service";
@Injectable()
export class AuthService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase | null, private readonly jwt: JwtService) {}
  private getDatabase(): AppDatabase { if (!this.db) throw new ServiceUnavailableException("Ù¾Ø§ÛŒÚ¯Ø§Ù‡ Ø¯Ø§Ø¯Ù‡ Ø¯Ø± Ø¯Ø³ØªØ±Ø³ Ù†ÛŒØ³Øª"); return this.db; }
  async register(input: { fullName: string; email: string; password: string }) {
    const db = this.getDatabase(); const email = input.email.trim().toLowerCase(); const passwordHash = await hashPassword(input.password);
    try { return await db.transaction(async (tx) => {
      const [user] = await tx.insert(users).values({ fullName: input.fullName.trim(), email, passwordHash }).returning({ id: users.id, fullName: users.fullName, email: users.email, emailVerifiedAt: users.emailVerifiedAt });
      const [customer] = await tx.select({ id: roles.id }).from(roles).where(eq(roles.name, "Customer")).limit(1);
      if (!customer) throw new ServiceUnavailableException("Ù†Ù‚Ø´ Customer Ø¯Ø± Ø¯ÛŒØªØ§Ø¨ÛŒØ³ ØªØ¹Ø±ÛŒÙ Ù†Ø´Ø¯Ù‡ Ø§Ø³Øª");
      await tx.insert(userRoles).values({ userId: user.id, roleId: customer.id });
      return this.createSession(user);
    }); } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") throw new ConflictException("Ø§ÛŒÙ† Ø§ÛŒÙ…ÛŒÙ„ Ù‚Ø¨Ù„Ø§Ù‹ Ø«Ø¨Øª Ø´Ø¯Ù‡ Ø§Ø³Øª");
      throw error;
    }
  }
  async login(input: { email: string; password: string }) {
    const db = this.getDatabase(); const email = input.email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !(await verifyPassword(input.password, user.passwordHash))) throw new UnauthorizedException("Ø§ÛŒÙ…ÛŒÙ„ ÛŒØ§ Ø±Ù…Ø² Ø¹Ø¨ÙˆØ± Ù†Ø§Ø¯Ø±Ø³Øª Ø§Ø³Øª");
    return this.createSession({ id: user.id, fullName: user.fullName, email: user.email, emailVerifiedAt: user.emailVerifiedAt });
  }
  async profile(userId: string) {
    const db = this.getDatabase();
    const [user] = await db.select({ id: users.id, fullName: users.fullName, email: users.email, emailVerifiedAt: users.emailVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException("Ø­Ø³Ø§Ø¨ Ú©Ø§Ø±Ø¨Ø±ÛŒ Ù¾ÛŒØ¯Ø§ Ù†Ø´Ø¯");
    const assigned = await db.select({ name: roles.name }).from(userRoles).innerJoin(roles, and(eq(userRoles.roleId, roles.id), eq(userRoles.userId, userId)));
    return { ...user, roles: assigned.map(({ name }) => name) };
  }
  private createSession(user: { id: string; fullName: string; email: string; emailVerifiedAt: Date | null }) {
    return { user: { id: user.id, fullName: user.fullName, email: user.email, emailVerifiedAt: user.emailVerifiedAt }, accessToken: this.jwt.sign({ sub: user.id, email: user.email }) };
  }
}

