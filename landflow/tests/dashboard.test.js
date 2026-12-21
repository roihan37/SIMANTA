import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { PGlite } from "@electric-sql/pglite";
import { app } from "../apps/api/src/app.js";
import { init } from "../apps/api/src/db/index.js";
import { period, statuses } from "../packages/contracts/index.js";
import { metrics } from "../apps/web/src/features/dashboard/metrics.js";
let db;
before(async () => {
  db = new PGlite();
  await init(db, true);
});
after(async () => db.close());
async function load(mode, date) {
  const { body } = await request(app(db))
    .get("/api/dashboard")
    .query({ mode, date })
    .expect(200);
  return { ...body, ...metrics(body.rows, body.start, body.end, mode) };
}
test("Tanggal tidak sah ditolak", async () => {
  await request(app(db))
    .get("/api/dashboard?mode=day&date=2026-02-29")
    .expect(400);
});
test("Februari kabisat", () =>
  assert.deepEqual(period("month", "2024-02-29"), [
    "2024-02-01",
    "2024-03-01",
  ]));
for (const [mode, n] of [
  ["day", 24],
  ["month", 31],
  ["year", 12],
]) {
  test("Rekonsiliasi " + mode, async () => {
    const { groups, series, rows } = await load(mode, "2026-12-15");
    assert.equal(series.length, n);
    assert.equal(rows.length, new Set(rows.map((r) => r.parcel)).size);
    assert.equal(
      statuses.reduce((s, k) => s + groups[k].length, 0),
      rows.length,
    );
    for (const [k, name] of [
      ["done", "Selesai"],
      ["incoming", "Masuk"],
    ])
      assert.deepEqual(
        series.flatMap((b) => b[k].map((r) => r.parcel)).sort(),
        groups[name + " periode ini"].map((r) => r.parcel).sort(),
      );
    assert.ok(groups["Selesai periode ini"].length > 0);
  });
}
test("Selesai tahunan sama dengan jumlah dua belas bulan", async () => {
  let count = 0;
  for (let i = 1; i <= 12; i++)
    count += (await load("month", "2026-" + String(i).padStart(2, "0") + "-01"))
      .groups["Selesai periode ini"].length;
  assert.equal(
    count,
    (await load("year", "2026-01-01")).groups["Selesai periode ini"].length,
  );
});
test("Perubahan tepat tengah malam WIB dan QC berulang", async () => {
  for (const [time, stage] of [
    ["2026-12-31T16:59:59Z", "QC"],
    ["2026-12-31T17:00:00Z", "Selesai"],
    ["2027-01-01T17:00:00Z", "Selesai"],
  ])
    await db.query(
      "INSERT INTO work_event(parcel,at_time,hak,kel,kec,kw,team,pic,stage) VALUES (9000,$1,'001','X','Y',4,'A','B',$2)",
      [time, stage],
    );
  assert.equal((await load("day", "2026-12-31")).rows.at(-1).stage, "QC");
  assert.equal(
    (await load("day", "2027-01-01")).groups["Selesai periode ini"].at(-1)
      .parcel,
    9000,
  );
  assert.equal(
    (await load("day", "2027-01-02")).groups["Selesai periode ini"].some(
      (r) => r.parcel === 9000,
    ),
    false,
  );
});
