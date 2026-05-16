/**
 * Applies supabase/migrations/*.sql using a direct Postgres connection.
 *
 * Add to .env.local (Supabase → Project Settings → Database → Connection string):
 *   DATABASE_URL=postgresql://postgres.[ref]:[PASSWORD]@aws-0-....pooler.supabase.com:6543/postgres
 *
 * Run: npm run db:migrate
 */
import { readFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnvLocal() {
  try {
    const raw = readFileSync(join(root, ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    // optional
  }
}

loadEnvLocal();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error(
    "Missing DATABASE_URL in .env.local.\n" +
      "Get it from Supabase Dashboard → Project Settings → Database → URI (pooler).\n" +
      "Or paste supabase/migrations/001_profiles.sql into the SQL Editor and run it manually."
  );
  process.exit(1);
}

const { default: postgres } = await import("postgres");

const sql = postgres(databaseUrl, { max: 1 });

const migrationsDir = join(root, "supabase", "migrations");
const files = readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

console.log(`Applying ${files.length} migration(s)...`);

for (const file of files) {
  const path = join(migrationsDir, file);
  const body = readFileSync(path, "utf8");
  console.log(`→ ${file}`);
  await sql.unsafe(body);
}

await sql.end();
console.log("Done.");
