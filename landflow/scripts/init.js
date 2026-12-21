import { connect, init } from "../apps/api/src/db/index.js";
if (!process.env.DATABASE_URL)
  throw Error("Isi DATABASE_URL untuk PostgreSQL lokal");
const db = await connect();
try {
  await init(db, process.argv.includes("--demo"));
} finally {
  await db.close();
}
