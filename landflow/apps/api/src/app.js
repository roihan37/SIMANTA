import express from "express";
import { report } from "./modules/dashboard/report.js";
import { period } from "../../../packages/contracts/index.js";
export function app(db) {
  const a = express();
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
    res.status(500).json({ error: "Gagal memuat" });
  });
  return a;
}
