import { readFileSync, readdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
for (const file of [
  "AGENTS.md",
  "docs/DASHBOARD.md",
  "docs/WORKFLOW.md",
  "docs/plans/active.md",
  "database/migrations/001.sql",
  "tests/dashboard.test.js",
])
  assert.ok(existsSync(file), file);
for (const dir of ["apps/web/src", "apps/api/src", "packages/contracts"]) {
  for (const f of readdirSync(dir, { recursive: true }).filter((x) =>
    /\.[jt]sx?$/.test(x),
  )) {
    const src = readFileSync(dir + "/" + f, "utf8");
    const forbidden = dir.includes("web")
      ? /DATABASE_URL|apps\/api|from ['"]pg['"]/
      : dir.includes("api")
        ? /apps\/web|from ['"]react['"]/
        : /apps\/|node:|from ['"]pg['"]/;
    assert.doesNotMatch(src, forbidden, dir + "/" + f);
  }
}
console.log("Struktur dan batas impor dasar OK");
