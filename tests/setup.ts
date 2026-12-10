import { config } from "dotenv";

// Loaded before any test file — and critically, before lib/db/client.ts is
// first imported anywhere in the test run — so DATABASE_URL points at the
// dedicated bfdo_management_test database, never the dev database used for
// manual browser verification. See .env.test and docs/testing.md.
config({ path: ".env.test", override: true });

// Hard stop: these suites wipe every table (tests/helpers/reset-db.ts).
// Refuse to run unless DATABASE_URL clearly names a test database, so a
// missing .env.test can never fall through to a real database.
const databaseName = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? "").pathname.slice(1);
  } catch {
    return "";
  }
})();
if (!/test/i.test(databaseName)) {
  // Point at an address nothing listens on: database tests then fail to
  // connect (harmlessly) while pure unit tests still run.
  console.warn(
    `[tests] DATABASE_URL is not a test database ("${databaseName || "(none)"}"); database tests are disabled. ` +
      "Create .env.test with a database whose name contains 'test' (see docs/testing.md).",
  );
  process.env.DATABASE_URL = "mysql://refused:refused@127.0.0.1:1/not_a_test_database";
}
