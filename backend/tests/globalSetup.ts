import "../src/lib/env.js";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

function databaseTarget(connectionString: string): string {
  const url = new URL(connectionString);
  return `${url.hostname.toLowerCase()}:${url.port || "5432"}${url.pathname}`;
}

function requireTestDatabaseUrl(): string {
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!testUrl) {
    throw new Error("Refusing to run tests: TEST_DATABASE_URL is not set.");
  }
  const devUrl = process.env.DATABASE_URL;
  if (devUrl && (testUrl === devUrl || databaseTarget(testUrl) === databaseTarget(devUrl))) {
    throw new Error(
      "Refusing to run tests: TEST_DATABASE_URL points to the same database as DATABASE_URL.",
    );
  }
  return testUrl;
}

export default function setup(): void {
  const testUrl = requireTestDatabaseUrl();
  const prismaCli = createRequire(import.meta.url).resolve("prisma/build/index.js");

  execFileSync(process.execPath, [prismaCli, "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: testUrl },
    stdio: "inherit",
  });
}
