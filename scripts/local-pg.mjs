import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "path";

const PORT = Number(process.env.LOCAL_PG_PORT || 54329);
const DATA_DIR = path.resolve(process.cwd(), ".fitroot-pgdata");

async function main() {
  const db = new PGlite(DATA_DIR);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    port: PORT,
    host: "127.0.0.1",
  });

  await server.start();
  console.log(
    `[FITROOT Local PostgreSQL] Listening on postgresql://postgres:postgres@127.0.0.1:${PORT}/fitroot?sslmode=disable&connection_limit=1&pool_timeout=30`
  );

  const shutdown = async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[FITROOT Local PostgreSQL] Failed to start:", err);
  process.exit(1);
});
