import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers, Download, RefreshCw } from "lucide-react";
import { fields } from "../../../../../packages/contracts/index.js";
import { metrics } from "./metrics";
import { PeriodTabs } from "../../components/ui/tabs";
type Row = { [key: string]: string | number | boolean | null; parcel: number; status: string; entered: string; done: string | null; overdue: boolean };
type Report = { rows: Row[]; start: string; end: string };
const labels: Record<string, string> = fields;
const menus = ["Dashboard", "Data Bidang", "Monitoring", "Laporan", "Master Data", "Pengaturan"];
const keys = Object.keys(fields);
const csv = (x: unknown) =>
  '"' +
  String(x ?? "")
    .replace(/^[=+@-]/, "'$&")
    .replaceAll('"', '""') +
  '"';
function download(rows: Row[]) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      [
        "\ufeff" +
          [Object.values(fields), ...rows.map((r) => keys.map((k) => r[k]))]
            .map((line) => line.map(csv).join(","))
            .join("\r\n"),
      ],
      { type: "text/csv" },
    ),
  );
  link.download = "simanta-laporan.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function App({ demo, shared, logout }: { demo: boolean; shared: boolean; logout: () => void }) {
  const client = useQueryClient();
  const [menu, setMenu] = useState("Dashboard");
  const [mode, M] = useState("month"),
    [date, D] = useState(demo ? "2026-12-15" : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())),
    [filters, F] = useState<Record<string, string>>({}),
    [pick, P] = useState("Total bidang"),
    [page, B] = useState(0);
  const q = useQuery<Report>({
    queryKey: ["data", mode, date],
    queryFn: async () => {
      const r = await fetch("/api/dashboard?mode=" + mode + "&date=" + date);
      if (r.status === 401) {
        client.setQueryData(["session"], { authenticated: false, demo, shared });
        client.removeQueries({ queryKey: ["data"] });
      }
      if (!r.ok) throw Error();
      return r.json();
    },
    refetchInterval: 30000,
    retry: 1,
  });
  function reset() {
    P("Total bidang");
    B(0);
  }
  function open(label: string) {
    P(label);
    B(0);
    document.querySelector("#list")?.scrollIntoView();
  }
  const { rows = [], start = date, end = date } = q.data ?? {};
  const data = rows.filter((r) =>
    Object.entries(filters).every(
      ([k, v]) =>
        !v ||
        (k === "search"
          ? [r.hak, r.su, r.nib]
              .join(" ")
              .toLowerCase()
              .includes(v.toLowerCase())
          : String(r[k]) === v),
    ),
  );
  const { groups, series } = metrics(data, start, end, mode);
  const max = Math.max(
    1,
    ...series.flatMap((x) => [x.incoming.length, x.done.length]),
  );
  const by = (k: string) => [...new Set(data.map((r) => String(r[k] ?? "")))].sort();
  const options = (k: string) =>
    [
      ...new Set(
        rows
          .filter((r) => k !== "kel" || !filters.kec || filters.kec === r.kec)
          .map((r) => String(r[k] ?? "")),
      ),
    ].sort();
  const drill: Record<string, Row[]> = { ...groups };
  const percent = (a: Row[]) =>
    a.length
      ? ((100 * a.filter((r) => r.status === "Selesai").length) / a.length)
          .toFixed(1)
          .replace(".", ",") + "%"
      : "N/A";
  const cards = Object.entries(groups).map(([name, list], i) => (
    <button
      key={name}
      onClick={() => open(name)}
      className={
        "panel text-left transition " +
        (pick === name ? "ring-2 ring-teal-600" : "")
      }
    >
      <span className="text-slate-600">{name}</span>
      <strong
        className={
          "block text-2xl mt-1 " +
          ([4, 7].includes(i)
            ? "text-teal-700"
            : [3, 8].includes(i)
              ? "text-amber-700"
              : "")
        }
      >
        {list.length.toLocaleString("id")}
      </strong>
    </button>
  ));
  const graph = series.map(({ key, incoming, done }) => {
    const label = key.slice(-2);
    return (
      <div className="flex-1 min-w-4 text-center" key={key}>
        <div className="h-40 flex gap-px items-end justify-center border-b border-slate-200">
          {[incoming, done].map((list, i) => {
            const title = (i ? "Selesai " : "Masuk ") + key;
            drill[title] = list;
            return (
              <button
                key={i}
                onClick={() => open(title)}
                title={title + " • " + list.length}
                aria-label={title + " • " + list.length}
                className={
                  "w-2/5 max-w-7 rounded-t-sm hover:opacity-70 " +
                  (i ? "bg-teal-600" : "bg-blue-400")
                }
                style={{ height: ((list.length / max) * 100) + "%" }}
              />
            );
          })}
        </div>
        <small>
          {mode === "year"
            ? "Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des".split(" ")[
                +label - 1
              ]
            : label}
        </small>
      </div>
    );
  });
  function breakdown(k: string, title: string) {
    return (
      <section key={k} className="panel">
        <h2>{title}</h2>
        <p className="text-xs text-slate-500 my-2">
          {k === "stage" ? "Jumlah bidang" : "Selesai / total bidang"}
        </p>
        {by(k).map((value) => {
          const list = data.filter((r) => String(r[k] ?? "") === value),
            name = labels[k] + " " + value;
          drill[name] = list;
          const n = list.filter((r) => r.status === "Selesai").length;
          return (
            <button
              key={value}
              onClick={() => open(name)}
              className="block w-full py-1.5"
            >
              <span className="flex justify-between">
                {value}
                <b>
                  {k === "stage"
                    ? list.length
                    : n + " / " + list.length + " · " + percent(list)}
                </b>
              </span>
              <div className="bg-slate-100 h-1.5 mt-1 rounded">
                <div
                  className="bg-teal-600 h-full rounded"
                  style={{
                    width:
                      k === "stage"
                        ? (list.length / data.length) * 100 + "%"
                        : percent(list).replace(",", "."),
                  }}
                />
              </div>
            </button>
          );
        })}
      </section>
    );
  }
  const summaries = [
    breakdown("stage", "Posisi pekerjaan"),
    breakdown("kel", "Progres kelurahan"),
    breakdown("team", "Progres tim"),
  ];
  const list = drill[pick] ?? [];
  const visiblePage = Math.min(page, Math.max(0, Math.ceil(list.length / 25) - 1));
  return (
    <>
      <header className="bg-[#102942] text-white">
        <div className="max-w-[1440px] mx-auto p-5 flex items-center gap-3">
          <Layers className="text-teal-300" />
          <b className="text-xl">SIMANTA</b>
          <span className="hidden sm:block text-slate-300">Sistem Monitoring Data Pertanahan</span>
          <span className="ml-auto text-xs rounded-full bg-white/10 px-3 py-1">
            {demo ? "Demo • Data sintetis" : "Akun bersama • Akses penuh"}
          </span>
        </div>
      </header>
      <nav aria-label="Menu utama" className="navigation">
        <div className="max-w-[1440px] mx-auto flex gap-1 px-5 overflow-x-auto">
          {menus.map((name) => <button key={name} aria-current={menu === name ? "page" : undefined}
            onClick={() => { setMenu(name); reset(); }} className="nav-item">{name}</button>)}
        </div>
      </nav>
      <main className="max-w-[1440px] mx-auto p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="font-bold text-2xl">{menu}</h1>
            <span className="text-slate-500">
              Posisi akhir periode · WIB ·{" "}
              {q.dataUpdatedAt
                ? new Date(q.dataUpdatedAt).toLocaleTimeString("id", {
                    timeZone: "Asia/Jakarta",
                  })
                : "Memuat"}
            </span>
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            <PeriodTabs
              mode={mode}
              onChange={(v) => {
                M(v);
                reset();
              }}
            />
            {mode === "year" ? (
              <select
                aria-label="Tahun"
                value={date.slice(0, 4)}
                onChange={(e) => {
                  D(e.target.value + "-01-01");
                  reset();
                }}
              >
                {Array.from({ length: 100 }, (_, i) => (
                  <option key={i}>{2000 + i}</option>
                ))}
              </select>
            ) : (
              <input
                type={mode === "month" ? "month" : "date"}
                aria-label="Tanggal laporan"
                min={mode === "month" ? "2000-01" : "2000-01-01"}
                max={mode === "month" ? "2099-12" : "2099-12-31"}
                value={date.slice(
                  0,
                  mode === "year" ? 4 : mode === "month" ? 7 : 10,
                )}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v && /^20\d\d/.test(v)) {
                    D(
                      v +
                        (mode === "year"
                          ? "-01-01"
                          : mode === "month"
                            ? "-01"
                            : ""),
                    );
                    reset();
                  }
                }}
              />
            )}
            <button
              className="btn"
              aria-label="Segarkan"
              onClick={() => q.refetch()}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>
        {q.isError && (
          <p role="alert">
            Pembaruan gagal. Data sebelumnya mungkin sudah berubah. Coba
            segarkan.
          </p>
        )}
        {q.data ? (
          <>
            <div className="flex flex-wrap gap-2">
              {["kec", "kel", "kw", "team", "pic", "stage"].map((k) => (
                <select
                  aria-label={labels[k]}
                  key={k}
                  value={filters[k] || ""}
                  onChange={(e) => {
                    F({
                      ...filters,
                      ...(k === "kec" ? { kel: "" } : {}),
                      [k]: e.target.value,
                    });
                    reset();
                  }}
                >
                  <option value="">{labels[k]}</option>
                  {options(k).map((v) => (
                    <option key={v} value={v}>
                      {k === "kw" ? "KW " : ""}
                      {v}
                    </option>
                  ))}
                </select>
              ))}
              <input
                aria-label="Cari nomor hak, SU, NIB"
                placeholder="Nomor hak, SU, NIB"
                value={filters.search ?? ""}
                onChange={(e) => {
                  F({ ...filters, search: e.target.value });
                  reset();
                }}
              />
              <button
                className="btn"
                onClick={() => {
                  F({});
                  reset();
                }}
              >
                Reset
              </button>
            </div>
            {["Dashboard", "Monitoring"].includes(menu) && <>
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
              {cards.slice(0, 6)}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="panel">
                <span>Progres kumulatif</span>
                <b className="block text-2xl mt-1">{percent(data)}</b>
              </div>
              {cards.slice(6)}
            </div>
            </>}
            {!data.length && (
              <p>
                Tidak ada bidang untuk pilihan ini. {demo && "Data simulasi mencakup 2024 sampai 2026."}
              </p>
            )}
            {["Dashboard", "Laporan"].includes(menu) && <div className="panel">
              <div className="flex justify-between flex-wrap">
                <h2>
                  Aktivitas per{" "}
                  {mode === "year"
                    ? "bulan"
                    : mode === "month"
                      ? "hari"
                      : "jam"}
                </h2>
                <span className="text-blue-600">
                  ● Masuk　
                  <span className="text-teal-700">● Selesai pertama</span>
                </span>
              </div>
              <div className="overflow-auto">
                <div className="flex gap-1 min-w-[630px] mt-5">{graph}</div>
              </div>
              <small>
                Klik batang untuk menampilkan bidang. Tinggi maksimum {max}{" "}
                bidang.
              </small>
            </div>}
            {["Dashboard", "Monitoring"].includes(menu) && <div className="grid lg:grid-cols-3 gap-3">{summaries}</div>}
            {menu === "Master Data" && <section className="panel"><h2>Referensi pada akhir periode</h2>
              <p className="text-slate-500 my-2">Daftar berasal dari data laporan, sebelum filter. Pilih nilai untuk membuka bidang terkait.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{["kec", "kel", "kw", "team", "pic", "stage"].map(k => <div key={k}><h3 className="font-semibold mb-2">{labels[k]}</h3><div className="flex flex-wrap gap-2">{[...new Set(rows.map(r => String(r[k] ?? "")))].sort().map(v => <button className="btn" key={v} onClick={() => { F({ [k]: v }); setMenu("Data Bidang"); reset(); }}>{v || "Belum diisi"}</button>)}</div></div>)}</div>
            </section>}
            {menu === "Pengaturan" && <section className="panel space-y-3"><h2>Akses dan laporan</h2><p>SIMANTA — Sistem Monitoring Data Pertanahan · KW 4, 5, dan 6.</p><p>Satu akun bersama memiliki akses penuh. PIC adalah penanggung jawab pekerjaan, bukan akun login.</p><p>Zona waktu Asia/Jakarta. Pembaruan otomatis setiap 30 detik. Periode dan filter berlaku lintas menu selama halaman terbuka.</p><p>{demo ? "Mode demo memakai data sintetis yang diulang saat server dimulai." : "Sesi berlaku delapan jam. Keluar hanya mengakhiri sesi perangkat ini."}</p>{shared && <button className="btn" onClick={logout}>Keluar dari akun</button>}</section>}
            {!["Master Data", "Pengaturan"].includes(menu) &&
            <section id="list" className="panel">
              <div className="flex justify-between items-center flex-wrap gap-2 mb-4">
                <h2>
                  {pick} · {list.length} bidang
                </h2>
                <button className="btn" onClick={reset}>
                  Semua hasil filter
                </button>
                <button
                  className="btn flex gap-2"
                  onClick={() => download(list)}
                >
                  <Download size={16} />
                  Ekspor CSV
                </button>
              </div>
              <div className="overflow-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      {Object.values(fields).map((k) => (
                        <th key={k}>{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {list.slice(visiblePage * 25, visiblePage * 25 + 25).map((r) => (
                      <tr key={r.parcel}>
                        {keys.map((k) => (
                          <td key={k}>{String(r[k] ?? "")}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end items-center gap-4 mt-3">
                <button
                  className="btn"
                  disabled={!visiblePage}
                  onClick={() => B(visiblePage - 1)}
                >
                  Sebelumnya
                </button>
                {visiblePage + 1} / {Math.max(1, Math.ceil(list.length / 25))}
                <button
                  className="btn"
                  disabled={(visiblePage + 1) * 25 >= list.length}
                  onClick={() => B(visiblePage + 1)}
                >
                  Berikutnya
                </button>
              </div>
            </section>}
          </>
        ) : (
          q.isPending && (
            <div role="status" className="panel animate-pulse">Memuat laporan…</div>
          )
        )}
      </main>
    </>
  );
}
