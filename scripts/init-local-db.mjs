import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const PORT = Number(process.env.LOCAL_PG_PORT || 54329);
const DATA_DIR = path.resolve(process.cwd(), ".fitroot-pgdata");
const DB_URL = `postgresql://postgres:postgres@127.0.0.1:${PORT}/fitroot?sslmode=disable`;

async function main() {
  const db = new PGlite(DATA_DIR);
  await db.waitReady;

  const check = await db.query(
    `SELECT to_regclass('public.users') AS exists;`
  );
  if (!check.rows[0]?.exists) {
    console.log("[FITROOT] Applying PostgreSQL migration...");
    const migrationPath = path.resolve(
      process.cwd(),
      "prisma/migrations/20261214000000_init/migration.sql"
    );
    const sql = fs.readFileSync(migrationPath, "utf8");
    await db.exec(sql);
    console.log("[FITROOT] Migration applied successfully.");
  } else {
    console.log("[FITROOT] Tables already exist in local PostgreSQL.");
  }

  const server = new PGLiteSocketServer({
    db,
    port: PORT,
    host: "127.0.0.1",
  });
  await server.start();
  console.log(`[FITROOT] Local PostgreSQL listening on 127.0.0.1:${PORT}`);

  const exitCode = await new Promise((resolve) => {
    const child = spawn("npx tsx prisma/seed.ts", {
      stdio: "inherit",
      shell: true,
      env: { ...process.env, DATABASE_URL: DB_URL, DIRECT_URL: DB_URL },
    });
    child.on("close", (code) => resolve(code ?? 1));
  });

  await server.stop();
  await db.close();

  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
