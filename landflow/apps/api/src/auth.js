import session from "express-session";
import { createHash, timingSafeEqual } from "node:crypto";

export function authConfig(env = process.env) {
  const { SHARED_USERNAME: username, SHARED_PASSWORD: password, SESSION_SECRET: secret } = env;
  const configured = username || password || secret;
  if (!configured && !env.DATABASE_URL && env.NODE_ENV !== "production") return null;
  if (!username || !password || password.length < 16 || !secret || secret.length < 32)
    throw Error("Atur SHARED_USERNAME, SHARED_PASSWORD (minimal 16 karakter), SESSION_SECRET (minimal 32 karakter).");
  return { username, password, secret, demo: !env.DATABASE_URL, secure: env.NODE_ENV === "production" };
}
const equal = (a, b) => timingSafeEqual(
  createHash("sha256").update(String(a ?? "")).digest(),
  createHash("sha256").update(b).digest(),
);
export function installAuth(a, config) {
  a.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  if (!config) {
    a.get("/api/session", (req, res) => res.json({ authenticated: true, demo: true, shared: false }));
    return;
  }
  // Single-process sessions; restart revokes all sessions. Expired sessions are swept.
  const store = new session.MemoryStore();
  const sweep = setInterval(() => store.all(() => {}), 60000);
  sweep.unref();
  a.use(session({
    name: "simanta.sid", secret: config.secret, store,
    resave: false, saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "strict", secure: config.secure, maxAge: 8 * 60 * 60 * 1000 },
  }));
  a.get("/api/session", (req, res) => res.json({ authenticated: !!req.session.authenticated, demo: !!config.demo, shared: true }));
  // Only same-origin JSON writes. Browsers cannot submit cross-origin forms here.
  a.use("/api", (req, res, next) => {
    if (req.method !== "GET" && (!req.is("application/json") || req.get("sec-fetch-site") === "cross-site"))
      return res.status(403).json({ error: "Permintaan ditolak" });
    next();
  });
  let failures = 0, windowEnd = 0;
  a.post("/api/login", (req, res, next) => {
    if (Date.now() >= windowEnd) { failures = 0; windowEnd = Date.now() + 60000; }
    if (failures >= 10) return res.status(429).json({ error: "Terlalu banyak percobaan. Coba satu menit lagi." });
    if (!equal(req.body?.username, config.username) || !equal(req.body?.password, config.password)) {
      failures++;
      return res.status(401).json({ error: "Nama akun atau kata sandi salah" });
    }
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.authenticated = true;
      req.session.save((error) => error ? next(error) : res.json({ authenticated: true }));
    });
  });
  a.post("/api/logout", (req, res, next) => req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("simanta.sid", { httpOnly: true, sameSite: "strict", secure: config.secure });
    res.sendStatus(204);
  }));
  a.use("/api", (req, res, next) => req.session.authenticated ? next() : res.status(401).json({ error: "Silakan masuk" }));
}
