import { registerRequestSchema, type RegisterRequest } from "@khatoon/shared";

export const SUPER_ADMIN_ROLE_NAME = "Super Admin";
export const DEFAULT_SUPERADMIN_NAME = "مدیر ارشد";
export const SEED_SUPERADMIN_ENV_KEYS = {
  fullName: "SEED_SUPERADMIN_NAME",
  email: "SEED_SUPERADMIN_EMAIL",
  password: "SEED_SUPERADMIN_PASSWORD",
} as const;

export type SeedFirstUserField = "fullName" | "email" | "password";
export type SeedFirstUserDraft = Partial<Record<SeedFirstUserField, string>>;
export type SeedFirstUserArgs = { help: boolean; draft: SeedFirstUserDraft };
export type SeedFirstUserValidation = { ok: true; value: RegisterRequest } | { ok: false; errors: string[] };

export class SeedFirstUserCliError extends Error {}

const FIELD_ERROR_MESSAGES: Record<SeedFirstUserField, string> = {
  fullName: "نام کامل باید بین ۲ تا ۱۲۰ کاراکتر باشد",
  email: "ایمیل معتبر نیست",
  password: "رمز عبور باید بین ۱۰ تا ۱۲۸ کاراکتر باشد",
};

const FLAG_TO_FIELD: Record<string, SeedFirstUserField> = {
  "--name": "fullName",
  "--full-name": "fullName",
  "--email": "email",
  "--password": "password",
};

export function parseSeedFirstUserArgs(argv: string[]): SeedFirstUserArgs {
  const draft: SeedFirstUserDraft = {};
  let help = false;
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index] ?? "";
    if (token === "--") continue;
    if (token === "--help" || token === "-h") {
      help = true;
      continue;
    }
    const separator = token.indexOf("=");
    const flag = separator === -1 ? token : token.slice(0, separator);
    const field = FLAG_TO_FIELD[flag];
    if (!field) throw new SeedFirstUserCliError(`گزینهٔ ناشناخته ${flag}`);
    const value = separator === -1 ? argv[++index] : token.slice(separator + 1);
    if (value === undefined) throw new SeedFirstUserCliError(`مقدار ${flag} مشخص نشده است`);
    draft[field] = value;
  }
  return { help, draft };
}

export function resolveSeedFirstUserDraft(args: SeedFirstUserDraft, env: NodeJS.ProcessEnv): SeedFirstUserDraft {
  const draft: SeedFirstUserDraft = {};
  for (const field of ["fullName", "email", "password"] as const) {
    const value = cleanValue(args[field]) ?? cleanValue(env[SEED_SUPERADMIN_ENV_KEYS[field]]);
    if (value !== undefined) draft[field] = value;
  }
  return draft;
}

export function getMissingSeedFirstUserFields(draft: SeedFirstUserDraft): SeedFirstUserField[] {
  return (["fullName", "email", "password"] as const).filter((field) => draft[field] === undefined);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateSeedFirstUserDraft(draft: SeedFirstUserDraft): SeedFirstUserValidation {
  const parsed = registerRequestSchema.safeParse({
    fullName: draft.fullName ?? "",
    email: normalizeEmail(draft.email ?? ""),
    password: draft.password ?? "",
  });
  if (parsed.success) return { ok: true, value: parsed.data };
  const messages = new Set<string>();
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0]) as SeedFirstUserField;
    messages.add(FIELD_ERROR_MESSAGES[field] ?? issue.message);
  }
  return { ok: false, errors: [...messages] };
}

function cleanValue(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}
