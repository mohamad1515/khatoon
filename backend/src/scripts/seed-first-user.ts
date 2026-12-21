import "../load-env";
import { createInterface, type Interface } from "node:readline";
import { Writable } from "node:stream";
import { eq } from "drizzle-orm";
import { Pool } from "pg";
import { environmentSchema, type RegisterRequest } from "@khatoon/shared";
import { hashPassword } from "../auth/password.service";
import { createDatabase } from "../db/database";
import { seedAuthorization } from "../db/seed-authorization";
import { roles, userRoles } from "../roles/roles.schema";
import { users } from "../users/users.schema";
import {
  DEFAULT_SUPERADMIN_NAME,
  SEED_SUPERADMIN_ENV_KEYS,
  SUPER_ADMIN_ROLE_NAME,
  SeedFirstUserCliError,
  normalizeEmail,
  parseSeedFirstUserArgs,
  resolveSeedFirstUserDraft,
  validateSeedFirstUserDraft,
} from "./seed-first-user-input";

const USAGE = [
  "ساخت حساب مدیر ارشد (Super Admin)",
  "",
  "اجرا:",
  "  pnpm seed:firstuser",
  "  pnpm seed:firstuser --email admin@example.com --password 'a-strong-password' --name 'نام مدیر'",
  "",
  "گزینه‌ها:",
  "  --name <نام کامل>     نام حساب (پیش‌فرض: مدیر ارشد)",
  "  --email <ایمیل>        ایمیل ورود",
  "  --password <رمز>       رمز عبور (۱۰ تا ۱۲۸ کاراکتر)",
  "  --help                 نمایش همین راهنما",
  "",
  "متغیرهای محیطی جایگزین:",
  `  ${SEED_SUPERADMIN_ENV_KEYS.fullName}، ${SEED_SUPERADMIN_ENV_KEYS.email}، ${SEED_SUPERADMIN_ENV_KEYS.password}`,
  "",
  "اگر مقداری داده نشود و ترمینال تعاملی باشد، همان‌جا پرسیده می‌شود.",
  "اگر حسابی با همان ایمیل وجود داشته باشد، رمز و نام آن تغییر نمی‌کند و فقط نقش Super Admin به آن اضافه می‌شود.",
].join("\n");

type SeedResult = { id: string; email: string; created: boolean; roleGranted: boolean };

async function main() {
  const { help, draft: fromArgs } = parseSeedFirstUserArgs(process.argv.slice(2));
  if (help) {
    console.log(USAGE);
    return;
  }

  const draft = resolveSeedFirstUserDraft(fromArgs, process.env);
  const prompts = process.stdin.isTTY ? createPrompter() : undefined;

  if (!draft.fullName) {
    if (!prompts) draft.fullName = DEFAULT_SUPERADMIN_NAME;
    else draft.fullName = (await prompts.ask(`نام کامل [${DEFAULT_SUPERADMIN_NAME}]: `)).trim() || DEFAULT_SUPERADMIN_NAME;
  }
  if (!draft.email) {
    if (!prompts) throw new SeedFirstUserCliError(`ایمیل حساب مشخص نشده است؛ از --email یا ${SEED_SUPERADMIN_ENV_KEYS.email} استفاده کنید.`);
    draft.email = (await prompts.ask("ایمیل ورود: ")).trim();
  }
  if (!draft.password) {
    if (!prompts) throw new SeedFirstUserCliError(`رمز عبور مشخص نشده است؛ از --password یا ${SEED_SUPERADMIN_ENV_KEYS.password} استفاده کنید.`);
    const password = await prompts.askHidden("رمز عبور (حداقل ۱۰ کاراکتر): ");
    const confirmation = await prompts.askHidden("تکرار رمز عبور: ");
    if (password !== confirmation) throw new SeedFirstUserCliError("رمز عبور و تکرار آن یکسان نیستند.");
    draft.password = password;
  }

  const validation = validateSeedFirstUserDraft(draft);
  if (!validation.ok) throw new SeedFirstUserCliError(`ورودی نامعتبر است:\n- ${validation.errors.join("\n- ")}`);

  const result = await seedSuperAdmin(validation.value);
  report(result);
}

async function seedSuperAdmin(input: RegisterRequest): Promise<SeedResult> {
  const env = environmentSchema.parse(process.env);
  const pool = new Pool({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 8000 });
  try {
    await pool.query("select 1");
    const db = createDatabase(pool);
    await seedAuthorization(db);
    const email = normalizeEmail(input.email);
    const passwordHash = await hashPassword(input.password);

    return await db.transaction(async (tx) => {
      const [superAdminRole] = await tx.select({ id: roles.id }).from(roles).where(eq(roles.name, SUPER_ADMIN_ROLE_NAME)).limit(1);
      if (!superAdminRole) throw new SeedFirstUserCliError(`نقش «${SUPER_ADMIN_ROLE_NAME}» در دیتابیس تعریف نشده است؛ ابتدا migrationها را اجرا کنید.`);

      const [existing] = await tx
        .select({ id: users.id, email: users.email })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
      if (existing) {
        const [granted] = await tx
          .insert(userRoles)
          .values({ userId: existing.id, roleId: superAdminRole.id })
          .onConflictDoNothing()
          .returning({ userId: userRoles.userId });
        return { id: existing.id, email: existing.email, created: false, roleGranted: Boolean(granted) };
      }

      const [created] = await tx
        .insert(users)
        .values({ fullName: input.fullName, email, passwordHash, emailVerifiedAt: new Date() })
        .returning({ id: users.id, email: users.email });
      await tx.insert(userRoles).values({ userId: created.id, roleId: superAdminRole.id });
      return { id: created.id, email: created.email, created: true, roleGranted: true };
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      throw new SeedFirstUserCliError("هم‌زمان درخواست دیگری همین ایمیل را ثبت کرد؛ دوباره اجرا کنید.");
    }
    throw error;
  } finally {
    await pool.end().catch(() => undefined);
  }
}

function report(result: SeedResult) {
  if (result.created) {
    console.log(`✔ حساب مدیر ارشد ساخته شد: ${result.email} (${result.id})`);
    return;
  }
  if (result.roleGranted) {
    console.log(`✔ حساب «${result.email}» از قبل وجود داشت؛ نقش «${SUPER_ADMIN_ROLE_NAME}» به آن اضافه شد و نام و رمز عبور تغییر نکرد (${result.id}).`);
    return;
  }
  console.log(`• حساب «${result.email}» از قبل وجود داشت و نقش «${SUPER_ADMIN_ROLE_NAME}» را هم دارد؛ تغییری لازم نبود (${result.id}).`);
}

function createPrompter() {
  const exitOnInterrupt = (rl: Interface) => {
    rl.on("SIGINT", () => {
      rl.close();
      process.exit(130);
    });
  };
  const ask = (question: string) =>
    new Promise<string>((resolve) => {
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      exitOnInterrupt(rl);
      rl.on("close", () => resolve(""));
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer);
      });
    });
  const askHidden = (question: string) =>
    new Promise<string>((resolve) => {
      const muted = new Writable({
        write(_chunk, _encoding, callback) {
          callback();
        },
      });
      const rl = createInterface({ input: process.stdin, output: muted, terminal: true });
      exitOnInterrupt(rl);
      rl.on("close", () => resolve(""));
      process.stdout.write(question);
      rl.question("", (answer) => {
        rl.close();
        process.stdout.write("\n");
        resolve(answer);
      });
    });
  return { ask, askHidden };
}

main().catch((error: unknown) => {
  if (error instanceof SeedFirstUserCliError) {
    console.error(`✖ ${error.message}`);
    console.error("برای راهنما اجرا کنید: pnpm seed:firstuser --help");
  } else {
    console.error("✖ ساخت مدیر ارشد ناموفق بود:", error instanceof Error ? error.message : error);
  }
  process.exitCode = 1;
});

