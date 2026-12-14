// Pine Hills db push: single SQLite schema, DATABASE_URL from shell or .env.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

function envUrl() {
  const fromEnv = process.env.DATABASE_URL;
  // Legacy paths from the previous project on this machine are ignored.
  if (fromEnv && !fromEnv.includes("custom.db") && !fromEnv.includes("coc.db")) return fromEnv;
  try {
    const line = readFileSync(".env", "utf8")
      .split("\n")
      .find((l) => l.startsWith("DATABASE_URL="));
    if (line) return line.slice("DATABASE_URL=".length).trim();
  } catch {}
  return "";
}

if (!envUrl()) {
  console.error("db:push: DATABASE_URL missing (shell and .env)");
  process.exit(1);
}
execSync(`npx prisma db push --accept-data-loss --schema prisma/schema.prisma`, { stdio: "inherit" });
