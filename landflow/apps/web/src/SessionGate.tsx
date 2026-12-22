import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers } from "lucide-react";
import { App } from "./features/dashboard/Dashboard";

type Session = { authenticated: boolean; demo: boolean; shared: boolean };
export function SessionGate() {
  const client = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const session = useQuery<Session>({ queryKey: ["session"], queryFn: async () => {
    const response = await fetch("/api/session");
    if (!response.ok) throw Error("Koneksi gagal");
    return response.json();
  }, refetchInterval: 30000, retry: 1 });
  async function logout() {
    try {
      const response = await fetch("/api/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (!response.ok) throw Error();
      client.clear();
      location.reload();
    } catch { setError("Gagal keluar. Coba lagi."); }
  }
  if (session.data?.authenticated) return <>{error && <p role="alert">{error}</p>}<App shared={session.data.shared} demo={session.data.demo} logout={logout} /></>;
  if (session.isPending) return <p role="status" className="p-8">Memuat SIMANTA…</p>;
  if (session.isError) return <div className="p-8"><p role="alert">Server tidak terhubung.</p><button className="btn" onClick={() => session.refetch()}>Coba lagi</button></div>;
  return <main className="min-h-screen grid place-items-center p-5"><form className="panel w-full max-w-sm space-y-4" onSubmit={async event => {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) });
      if (!response.ok) { const body = await response.json(); throw Error(body.error); }
      client.removeQueries({ queryKey: ["data"] });
      await session.refetch();
    } catch (e) { setError(e instanceof Error ? e.message : "Gagal masuk"); }
    finally { setBusy(false); }
  }}><Layers className="text-teal-700" /><h1 className="text-2xl font-bold">SIMANTA</h1><p>Sistem Monitoring Data Pertanahan</p>
    <label className="block">Akun bersama<input name="username" autoComplete="username" required className="block w-full mt-1" /></label>
    <label className="block">Kata sandi<input name="password" type="password" autoComplete="current-password" required className="block w-full mt-1" /></label>
    {error && <p role="alert">{error}</p>}<button className="btn w-full" disabled={busy}>{busy ? "Memeriksa…" : "Masuk"}</button>
  </form></main>;
}
