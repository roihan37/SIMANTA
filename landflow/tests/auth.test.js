import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../apps/api/src/app.js";
import { authConfig } from "../apps/api/src/auth.js";
const config = { username: "test-account", password: "synthetic-test-password", secret: "synthetic-session-secret-for-tests-only", secure: false };
const db = { query: async () => ({ rows: [] }) };
const report = "/api/dashboard?mode=month&date=2026-12-15";
test("Database nyata wajib akun lengkap; demo sintetis tidak memerlukan akun", () => {
  assert.equal(authConfig({}), null);
  assert.throws(() => authConfig({ DATABASE_URL: "postgres://example" }));
  assert.throws(() => authConfig({ NODE_ENV: "production" }));
  assert.throws(() => authConfig({ SHARED_USERNAME: "incomplete" }));
});
test("Akun bersama: akses penuh, sesi perangkat terpisah, logout", async () => {
  const a = app(db, config), first = request.agent(a), second = request.agent(a);
  await request(a).get(report).expect(401);
  await first.post("/api/login").send({ username: config.username, password: "wrong" }).expect(401);
  for (const device of [first, second]) {
    const response = await device.post("/api/login").send({ username: config.username, password: config.password }).expect(200);
    assert.match(response.headers["set-cookie"][0], /HttpOnly/);
    assert.match(response.headers["set-cookie"][0], /SameSite=Strict/);
    await device.get(report).expect(200);
  }
  await first.post("/api/logout").send({}).expect(204);
  await first.get(report).expect(401);
  await second.get(report).expect(200);
});
test("Login membatasi percobaan dan menolak pengiriman lintas situs", async () => {
  const a = app(db, config);
  await request(a).post("/api/login").set("Sec-Fetch-Site", "cross-site").send({}).expect(403);
  await request(a).post("/api/login").type("form").send({}).expect(403);
  for (let i = 0; i < 10; i++) await request(a).post("/api/login").send({}).expect(401);
  await request(a).post("/api/login").send({}).expect(429);
});
