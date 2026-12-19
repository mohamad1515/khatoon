import { Inject, Injectable, UnauthorizedException, ConflictException, ServiceUnavailableException, BadRequestException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { and, eq } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { DATABASE } from "../db/database.module";
import type { AppDatabase } from "../db/database";
import { users } from "../users/users.schema";
import { roles, userRoles } from "../roles/roles.schema";
import { hashPassword, verifyPassword } from "./password.service";
import { refreshSessions } from "./auth-session.schema";
import { environmentSchema } from "@khatoon/shared";
@Injectable()
export class AuthService {
  constructor(@Inject(DATABASE) private readonly db: AppDatabase | null, private readonly jwt: JwtService) {}
  private getDatabase(): AppDatabase { if (!this.db) throw new ServiceUnavailableException("پایگاه داده در دسترس نیست"); return this.db; }
  async register(input: { fullName: string; email: string; password: string }) {
    const db = this.getDatabase(); const email = input.email.trim().toLowerCase(); const passwordHash = await hashPassword(input.password);
    try { return await db.transaction(async (tx) => {
      const [user] = await tx.insert(users).values({ fullName: input.fullName.trim(), email, passwordHash }).returning({ id: users.id, fullName: users.fullName, email: users.email, emailVerifiedAt: users.emailVerifiedAt });
      const [customer] = await tx.select({ id: roles.id }).from(roles).where(eq(roles.name, "Customer")).limit(1);
      if (!customer) throw new ServiceUnavailableException("نقش Customer در دیتابیس تعریف نشده است");
      await tx.insert(userRoles).values({ userId: user.id, roleId: customer.id });
      return await this.createSession(user, tx);
    }); } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") throw new ConflictException("این ایمیل قبلاً ثبت شده است");
      throw error;
    }
  }
  async login(input: { email: string; password: string }) {
    const db = this.getDatabase(); const email = input.email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !(await verifyPassword(input.password, user.passwordHash))) throw new UnauthorizedException("ایمیل یا رمز عبور نادرست است");
    return await this.createSession({ id: user.id, fullName: user.fullName, email: user.email, emailVerifiedAt: user.emailVerifiedAt });
  }
  async profile(userId: string) {
    const db = this.getDatabase();
    const [user] = await db.select({ id: users.id, fullName: users.fullName, email: users.email, emailVerifiedAt: users.emailVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException("حساب کاربری پیدا نشد");
    const assigned = await db.select({ name: roles.name }).from(userRoles).innerJoin(roles, and(eq(userRoles.roleId, roles.id), eq(userRoles.userId, userId)));
    return { ...user, roles: assigned.map(({ name }) => name) };
  }
  async refresh(rawToken?: string) {
    if (!rawToken) throw new UnauthorizedException("نشست ورود معتبر نیست");
    const db = this.getDatabase();
    const tokenHash = this.hashToken(rawToken);
    const [session] = await db.select().from(refreshSessions).where(eq(refreshSessions.tokenHash, tokenHash)).limit(1);
    if (!session || session.revokedAt || session.expiresAt <= new Date()) throw new UnauthorizedException("نشست ورود معتبر نیست");
    const [user] = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
    if (!user) throw new UnauthorizedException("حساب کاربری یافت نشد");

    const now = new Date();
    const [replacement] = await db.update(refreshSessions).set({ revokedAt: now }).where(eq(refreshSessions.id, session.id)).returning();
    const next = await this.issueRefreshSession(user.id);
    await db.update(refreshSessions).set({ replacedBy: next.sessionId }).where(eq(refreshSessions.id, replacement.id));
    return {
      user: { id: user.id, fullName: user.fullName, email: user.email, emailVerifiedAt: user.emailVerifiedAt },
      accessToken: this.jwt.sign({ sub: user.id, email: user.email }),
      refreshToken: next.rawToken,
    };
  }

  async logout(rawToken?: string) {
    if (!rawToken) return { success: true };
    await this.getDatabase().update(refreshSessions).set({ revokedAt: new Date() }).where(eq(refreshSessions.tokenHash, this.hashToken(rawToken)));
    return { success: true };
  }

  async requestVerification(userId: string) {
    const db = this.getDatabase();
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException("حساب کاربری یافت نشد");
    if (user.emailVerifiedAt) return { success: true };
    const env = environmentSchema.parse(process.env);
    const token = this.jwt.sign(
      { sub: user.id, email: user.email, purpose: "email-verification" },
      { secret: env.ACCESS_TOKEN_SECRET, expiresIn: "24h" },
    );
    return env.NODE_ENV === "production" ? { success: true } : { success: true, verificationToken: token };
  }

  async verifyEmail(rawToken: string) {
    const env = environmentSchema.parse(process.env);
    let payload: { sub: string; purpose: string };
    try {
      payload = this.jwt.verify(rawToken, { secret: env.ACCESS_TOKEN_SECRET });
    } catch {
      throw new BadRequestException("لینک تأیید نامعتبر یا منقضی است");
    }
    if (payload.purpose !== "email-verification") throw new BadRequestException("لینک تأیید نامعتبر است");
    await this.getDatabase().update(users).set({ emailVerifiedAt: new Date(), updatedAt: new Date() }).where(eq(users.id, payload.sub));
    return { success: true };
  }

  async forgotPassword(email: string) {
    const db = this.getDatabase();
    const normalized = email.trim().toLowerCase();
    const [user] = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
    if (user) {
      const env = environmentSchema.parse(process.env);
      const token = this.jwt.sign(
        { sub: user.id, email: user.email, purpose: "password-reset" },
        { secret: env.REFRESH_TOKEN_SECRET, expiresIn: "1h" },
      );
      if (env.NODE_ENV !== "production") return { success: true, resetToken: token };
    }
    return { success: true };
  }

  async resetPassword(rawToken: string, password: string) {
    const env = environmentSchema.parse(process.env);
    let payload: { sub: string; purpose: string };
    try {
      payload = this.jwt.verify(rawToken, { secret: env.REFRESH_TOKEN_SECRET });
    } catch {
      throw new BadRequestException("لینک بازیابی نامعتبر یا منقضی است");
    }
    if (payload.purpose !== "password-reset") throw new BadRequestException("لینک بازیابی نامعتبر است");
    const passwordHash = await hashPassword(password);
    await this.getDatabase().update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, payload.sub));
    await this.getDatabase().update(refreshSessions).set({ revokedAt: new Date() }).where(eq(refreshSessions.userId, payload.sub));
    return { success: true };
  }

  private async createSession(
    user: { id: string; fullName: string; email: string; emailVerifiedAt: Date | null },
    db: Pick<AppDatabase, "insert"> = this.getDatabase(),
  ) {
    const refresh = await this.issueRefreshSession(user.id, db);
    return {
      user: { id: user.id, fullName: user.fullName, email: user.email, emailVerifiedAt: user.emailVerifiedAt },
      accessToken: this.jwt.sign({ sub: user.id, email: user.email }),
      refreshToken: refresh.rawToken,
    };
  }

  private async issueRefreshSession(userId: string, db: Pick<AppDatabase, "insert"> = this.getDatabase()) {
    const rawToken = randomBytes(48).toString("base64url");
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const [session] = await db.insert(refreshSessions).values({ userId, tokenHash, expiresAt }).returning({ id: refreshSessions.id });
    return { rawToken, sessionId: session.id };
  }

  private hashToken(rawToken: string) {
    return createHash("sha256").update(rawToken).digest("hex");
  }
}

