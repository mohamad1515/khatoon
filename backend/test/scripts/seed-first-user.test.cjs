const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  DEFAULT_SUPERADMIN_NAME,
  SEED_SUPERADMIN_ENV_KEYS,
  SeedFirstUserCliError,
  getMissingSeedFirstUserFields,
  normalizeEmail,
  parseSeedFirstUserArgs,
  resolveSeedFirstUserDraft,
  validateSeedFirstUserDraft,
} = require("../../dist/scripts/seed-first-user-input.js");

test("parses flags in both separate and inline forms", () => {
  const parsed = parseSeedFirstUserArgs(["--name", "مریم رضایی", "--email=maryam@example.com", "--password", "strong-pass-1"]);
  assert.equal(parsed.help, false);
  assert.deepEqual(parsed.draft, { fullName: "مریم رضایی", email: "maryam@example.com", password: "strong-pass-1" });
});

test("recognizes help and skips a bare argument separator", () => {
  assert.equal(parseSeedFirstUserArgs(["--help"]).help, true);
  assert.equal(parseSeedFirstUserArgs(["-h"]).help, true);
  assert.deepEqual(parseSeedFirstUserArgs(["--", "--email", "maryam@example.com"]).draft, { email: "maryam@example.com" });
});

test("rejects unknown flags and flags without a value", () => {
  assert.throws(() => parseSeedFirstUserArgs(["--role", "Admin"]), SeedFirstUserCliError);
  assert.throws(() => parseSeedFirstUserArgs(["--email"]), SeedFirstUserCliError);
});

test("resolves arguments over environment values and trims blanks away", () => {
  const draft = resolveSeedFirstUserDraft(
    { email: "arg@example.com", password: "   " },
    {
      [SEED_SUPERADMIN_ENV_KEYS.fullName]: "مدیر محیط",
      [SEED_SUPERADMIN_ENV_KEYS.email]: "env@example.com",
      [SEED_SUPERADMIN_ENV_KEYS.password]: "env-password-1",
    },
  );
  assert.deepEqual(draft, { fullName: "مدیر محیط", email: "arg@example.com", password: "env-password-1" });
  assert.deepEqual(resolveSeedFirstUserDraft({}, {}), {});
});

test("reports missing fields in a stable order", () => {
  assert.deepEqual(getMissingSeedFirstUserFields({}), ["fullName", "email", "password"]);
  assert.deepEqual(getMissingSeedFirstUserFields({ fullName: "مدیر", email: "a@example.com", password: "strong-pass-1" }), []);
  assert.deepEqual(getMissingSeedFirstUserFields({ email: "a@example.com" }), ["fullName", "password"]);
});

test("normalizes email like the registration flow does", () => {
  assert.equal(normalizeEmail("  Maryam@Example.COM "), "maryam@example.com");
});

test("validates the draft against the shared registration contract", () => {
  const valid = validateSeedFirstUserDraft({ fullName: " مریم رضایی ", email: " Maryam@Example.com ", password: "strong-pass-1" });
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.value, { fullName: "مریم رضایی", email: "maryam@example.com", password: "strong-pass-1" });

  const invalid = validateSeedFirstUserDraft({ fullName: "م", email: "not-an-email", password: "short" });
  assert.equal(invalid.ok, false);
  assert.equal(invalid.errors.length, 3);
});

test("defaults the display name when it is not provided", () => {
  assert.equal(DEFAULT_SUPERADMIN_NAME, "مدیر ارشد");
});
