import { readFile } from "node:fs/promises";
import pg from "pg";
export async function init(db, seed = false) {
  for (const name of [
    "migrations/001.sql",
    ...(seed ? ["seeds/demo.sql"] : []),
  ])
    await db.exec(
      await readFile(
        new URL("../../../../database/" + name, import.meta.url),
        "utf8",
      ),
    );
}
export async function connect() {
  if (process.env.DATABASE_URL) {
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
    return {
      query: pool.query.bind(pool),
      exec: pool.query.bind(pool),
      close: () => pool.end(),
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  await init(db, true);
  return db;
}
