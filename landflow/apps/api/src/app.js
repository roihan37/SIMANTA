import { installAuth } from "./auth.js";
import express from "express";
import { report } from "./modules/dashboard/report.js";
import { period } from "../../../packages/contracts/index.js";
export function app(db, auth = null) {
  const a = express();
  a.disable("x-powered-by");
  a.use(express.json({ limit: "4kb" }));
  installAuth(a, auth);
  a.get("/api/dashboard", async (req, res) => {
    const { mode, date } = req.query;
    try {
      period(mode, date);
    } catch {
      return res.status(400).json({ error: "Periode tidak valid" });
    }
    res.set("Cache-Control", "no-store").json(await report(db, mode, date));
  });
  a.use((err, req, res, next) => {
    console.error(err.message);
    const status = err.status === 400 || err.status === 413 ? err.status : 500;
    res.status(status).json({ error: status === 500 ? "Gagal memuat" : "Permintaan tidak valid" });
  });
  return a;
}
