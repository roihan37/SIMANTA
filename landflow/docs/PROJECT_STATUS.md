# Pembaruan implementasi SIMANTA — 22 Desember 2026

Status implementasi: branding SIMANTA, enam menu, frontend TypeScript, sesi akun bersama per perangkat, filter/periode bersama, grafik dan drill-down, ekspor CSV seluruh subset. Master Data adalah referensi baca-saja; Pengaturan berisi informasi dan logout. Tidak ada CRUD baru, impor XLSX, atau perubahan skema/histori. API tetap JavaScript. Demo sintetis lokal tetap tersedia tanpa login; DATABASE_URL wajib konfigurasi akun lengkap.

Catatan audit sebelumnya dipertahankan di bawah sebagai baseline historis; pernyataan yang berbeda mengikuti pembaruan ini.

---

# Status proyek SIMANTA

Tanggal audit: **21 Desember 2026 (WIB)**. Status: **D00 tersedia sebagai demo lokal baca-saja dengan data sintetis; belum siap untuk data operasional**. Milestone implementasi berikutnya tetap **D01: filter kanonik, agregasi server, pagination, dan kesetaraan KPI–rincian–ekspor**.

Audit ini hanya menambahkan empat dokumen: dokumen ini, [arsitektur](ARCHITECTURE.md), [rencana pengembangan](DEVELOPMENT_PLAN.md), dan [utang teknis](TECHNICAL_DEBT.md). Tidak ada fitur, perubahan source aplikasi, migrasi, pembaruan dependensi, penghapusan berkas, atau deployment. Instalasi dependensi dan build menghasilkan artefak lokal yang diabaikan Git.

## Cakupan dan cara membaca hasil

Ditinjau: seluruh `AGENTS.md` pada root paket, web, API, dan database; README; seluruh dokumentasi `docs/` yang ada sebelum audit; package dan lockfile; source web/API/kontrak; migrasi dan seed; skrip, konfigurasi CI/infra, serta seluruh tes dan README placeholder. `../../Panduan_SIMANTA.md` dan gambar dashboard yang sudah tersedia juga diperiksa sebagai konteks. Peninjauan dibagi antara frontend, backend/database, serta harness/dependensi, kemudian disatukan dengan hasil perintah aktual.

Label bukti dalam laporan:

- **Dijalankan:** hasil perintah atau pemeriksaan data pada sesi audit ini.
- **Terkonfirmasi statis:** terlihat langsung pada source/konfigurasi; bukan hasil pengujian browser.
- **Risiko:** konsekuensi yang masuk akal tetapi belum direproduksi atau diukur.
- **Rencana:** belum diimplementasikan. Folder berisi README tidak dihitung sebagai fitur.

## Struktur repositori aktual

Root Git pada sesi ini adalah `SIMANTA/`; root aplikasi/npm adalah `SIMANTA/landflow/`. Seluruh perintah npm di bawah dijalankan dari root aplikasi. Pada awal audit, `landflow/`, `Dashboard_SIMANTA.png`, `Panduan_SIMANTA.md`, dan `.DS_Store` tercatat sebagai untracked pada root Git. Tidak ada commit atau staging dalam audit ini.

| Lokasi di dalam `landflow/` | Isi aktual                                                                |
| --------------------------- | ------------------------------------------------------------------------- |
| `apps/web/`                 | React/Vite; satu halaman dashboard dan komponen tabs                      |
| `apps/api/`                 | Express; satu endpoint dashboard; adapter PostgreSQL/PGlite               |
| `packages/contracts/`       | Konstanta status, kolom CSV, fungsi batas periode dalam JavaScript        |
| `database/`                 | Satu migrasi `001.sql`, satu seed sintetis deterministik                  |
| `scripts/`                  | Pemeriksaan batas impor dasar dan inisialisasi database                   |
| `tests/`                    | Satu berkas berisi tujuh tes; subfolder integration/e2e masih placeholder |
| `infra/`                    | Compose PostgreSQL 17 untuk lokal                                         |
| `docs/`                     | Aturan domain, dashboard, QA, ADR stack, rencana milestone dan template   |
| `.github/workflows/`        | Workflow verify yang mengasumsikan `landflow/` sebagai root checkout      |

Ini satu paket npm dengan pembagian folder, belum merupakan npm workspace dengan paket web/API/kontrak independen. Pembagian tersebut cukup untuk demo, tetapi jangan menganggap batas paket sudah ditegakkan oleh package manager.

## Matriks fitur dan bukti

| Area                 | Implementasi saat ini                                                       | Bukti dan kekurangan                                                                                                                                                                |
| -------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard periode    | Harian, bulanan, tahunan; batas WIB eksklusif                               | API dan metrik diuji; interaksi pemilih tanggal belum diuji browser                                                                                                                 |
| KPI                  | Total, lima status, progres kumulatif, masuk/selesai periode, lewat tenggat | Rekonsiliasi jumlah/ID dan selesai pertama diuji; target/perbandingan periode belum ada                                                                                             |
| Filter               | Kecamatan, kelurahan, KW, tim, PIC, tahap, pencarian hak/SU/NIB             | Berjalan di browser; perubahan kecamatan mengosongkan kelurahan pada source                                                                                                         |
| Grafik dan rincian   | Grafik batang HTML; klik kartu/batang/tahap/kelurahan/tim memilih subset    | Recharts belum digunakan; batang nol diberi tinggi minimum 1%                                                                                                                       |
| Tabel dan ekspor     | 12 kolom, 25 baris per halaman lokal; CSV seluruh subset terpilih           | TanStack Table belum digunakan; download dan identitas CSV belum diuji end-to-end                                                                                                   |
| Pembaruan data       | TanStack Query, polling 30 detik, refresh, loading, empty/error state       | Source mempertahankan data cache saat refresh gagal; belum dibuktikan di browser                                                                                                    |
| API                  | `GET /api/dashboard?mode=...&date=...`                                      | Validasi periode manual, SQL berparameter, error database generik; belum ada API v1                                                                                                 |
| Database             | Snapshot `work_event`; PGlite demo; adapter `pg`                            | SQL diuji pada PGlite; PostgreSQL server dan jalur `pg` belum diuji                                                                                                                 |
| Auth dan sesi        | Belum ada                                                                   | Target tetap satu akun bersama, sesi perangkat, dan PIC deklaratif sesuai AGENTS/ADR                                                                                                |
| Operasional          | Belum ada                                                                   | `auth`, `parcels`, `documents`, `workflow`, `assignments`, `mapping`, `qc`, `field`, `kkp`, `archives`, `imports`, `reports`, `master`, `audit`: 14 domain placeholder pada web/API |
| Impor/laporan        | CSV demo tersedia; impor belum ada                                          | XLSX header dua tingkat, preview, duplikasi, 19 kolom, dan KW terverifikasi masih rencana                                                                                           |
| Kesiapan operasional | Belum tersedia                                                              | Belum ada bukti autentikasi, transaksi mutasi, audit operasional, restore, uji beban, maupun UAT                                                                                    |

Fitur yang belum tersedia di atas sebagian besar sudah direncanakan dalam [rencana aktif](plans/active.md), [aturan workflow](WORKFLOW.md), dan [spesifikasi dashboard](DASHBOARD.md). Itu batas lingkup D00, bukan bukti regresi.

## Kesesuaian stack dan dependensi

Versi berikut berasal dari lockfile dan hasil `npm ls --depth=0`, bukan asumsi versi terbaru.

| Teknologi wajib | Versi/kondisi terpasang                     | Penilaian                                                                             |
| --------------- | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| React + Vite    | React/React DOM 19.3.1; Vite 7.3.8          | Digunakan; build berhasil                                                             |
| TypeScript      | Belum ada                                   | Semua source aplikasi JS/JSX; belum ada typecheck                                     |
| Express.js      | 5.3.0                                       | Digunakan dan diuji melalui Supertest                                                 |
| PostgreSQL      | `pg` 8.23.1; Compose `postgres:17`          | Adapter tersedia; server belum diverifikasi; tes menggunakan PGlite 0.6.3             |
| Tailwind CSS    | Tailwind dan plugin Vite 4.3.5              | Digunakan; build CSS berhasil                                                         |
| shadcn/ui       | Tabs memakai Radix UI 1.9.1 secara langsung | Belum ada adopsi komponen/konfigurasi shadcn yang terstandar; README mengakui gap ini |
| TanStack Query  | 5.108.9                                     | Digunakan untuk fetch/cache/polling                                                   |
| TanStack Table  | Belum ada                                   | Tabel dan pagination manual                                                           |
| Recharts        | Belum ada                                   | Grafik menggunakan HTML/CSS                                                           |
| Lucide React    | 1.94.0                                      | Digunakan                                                                             |
| Zod             | Belum ada                                   | Belum ada schema request/response bersama                                             |

Alat lain: concurrently 10.1.0, Supertest 7.3.2, Prettier 3.10.3. React DOM memerlukan React `^19.3.1`; TanStack Query menerima React 18/19; Radix dan Lucide menerima React 19; plugin Tailwind menerima Vite 7. Persyaratan engine langsung yang diperiksa cocok dengan Node 24: Vite `^20.19.0 || >=22.12.0`, concurrently `>=22`, Express `>=18`, pg `>=16`, Supertest `>=14.18`, Prettier `>=14`. Tidak ditemukan konflik pada instalasi dan daftar paket langsung.

Kebutuhan Node Vite 7 juga dinyatakan dalam [pengumuman resmi Vite 7](https://vite.dev/blog/announcing-vite7). shadcn/ui menyediakan dukungan Tailwind 4 dan React 19, sehingga gap shadcn di sini adalah pekerjaan integrasi yang belum dilakukan, bukan ketidakcocokan kedua versi tersebut. [Dokumentasi resmi shadcn/ui](https://ui.shadcn.com/docs/tailwind-v4).

Belum ada `engines`, `packageManager`, pin runtime lokal, script lint/format-check/typecheck. Sejumlah alat build/test berada di `dependencies`. Jangan melakukan pembaruan major bersamaan dengan perubahan definisi domain. Kompatibilitas versi TypeScript/Zod/Table/Recharts baru harus diperiksa saat versi konkret dipilih; audit ini tidak memasangnya.

## Hasil verifikasi aktual

Lingkungan: **Darwin 25.6.0 arm64, Node v24.18.1, npm 11.16.0**. Database tes: **PGlite 0.6.3 dalam memori**, menggunakan migrasi dan seed proyek. Tidak menggunakan data kantor.

| Pemeriksaan                                                       | Exit | Hasil aktual                                                                                                              |
| ----------------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                                          | 0    | 231 paket ditambahkan, 238 diaudit; npm melaporkan 0 kerentanan; 24 detik                                                 |
| `npm ls --depth=0`                                                | 0    | Seluruh dependensi langsung terpasang sesuai lockfile; tidak ada paket invalid/missing yang dilaporkan                    |
| `npm run verify` pertama, dalam sandbox                           | 1    | Pemeriksaan struktur lulus; 1 tes lulus, 6 gagal karena `listen EPERM ... 127.0.0.1`; build belum dijalankan              |
| `npm run verify` ulang, di luar sandbox dengan izin eksekusi      | 0    | Pemeriksaan struktur lulus; **7/7 tes lulus**, 0 gagal/skip; tes sekitar 2,47 detik; build Vite berhasil dalam 1,24 detik |
| Pemeriksaan tambahan `report()` + `metrics()` melalui Node/PGlite | 0    | Empat sampel periode di bawah sesuai ekspektasi; database ditutup setelah selesai; tidak menambah berkas tes              |

Peringatan yang tetap ada:

- `npm ci`: skrip instalasi esbuild 0.28.2 dan fsevents 2.3.3 belum tercakup dalam konfigurasi `allowScripts`. Audit tidak mengubah kebijakan persetujuan skrip. Build berhasil di lingkungan ini; perilaku instalasi pada lingkungan bersih lain belum dibuktikan.
- Build: directive `"use client"` dari TanStack Query, Lucide, dan Radix diabaikan bundler. Peringatan tidak menggagalkan build; jangan menyamakan ini dengan build tanpa peringatan.
- Bundel keluaran: JS **294,91 kB / gzip 93,09 kB**, CSS **13,48 kB / gzip 3,78 kB**. Ukuran ini bukan hasil pengukuran kecepatan halaman atau kapasitas pengguna.

Tujuh tes yang lulus mencakup tanggal tidak sah, Februari kabisat, rekonsiliasi harian/bulanan/tahunan, jumlah selesai tahunan terhadap 12 bulan, dan tengah malam WIB serta selesai berulang. Tes memanggil API melalui Supertest dan fungsi metrik; tidak merender React.

Pemeriksaan tambahan menjalankan `init(db, true)`, `report(db, mode, date)`, dan `metrics(rows, start, end, mode)` pada PGlite baru, lalu mengasersi jumlah selesai dan bucket. Hasil:

| Periode/input               | Bidang pada akhir periode | Masuk periode | Selesai periode | Bucket |
| --------------------------- | ------------------------: | ------------: | --------------: | -----: |
| Harian `2026-12-15`         |                     1.775 |             2 |               1 |     24 |
| Bulanan `2026-12-15`        |                     1.800 |            50 |              30 |     31 |
| Tahunan `2026-12-15`        |                     1.800 |           596 |             362 |     12 |
| Tahunan kosong `2020-01-01` |                         0 |             0 |               0 |     12 |

Untuk Desember 2026, lima status adalah **78 belum mulai + 478 aktif + 83 tertahan + 1.082 selesai + 79 belum tuntas = 1.800**; lewat tenggat **79**. Progres menurut rumus UI adalah **60,1%**. Sampel kosong menghasilkan array kosong dan seluruh hitungan nol; tampilan `N/A` dikonfirmasi pada source, belum diamati melalui browser.

### Batas bukti

Belum dijalankan: browser 390/1440 px, keyboard/pembaca layar, download CSV, interaksi filter/pagination/retry, PostgreSQL server melalui `pg`, Docker, uji migrasi database terisi, beban 10.000 bidang/10 sesi, backup/restore, atau CI remote. Gambar [Dashboard_SIMANTA.png](../../Dashboard_SIMANTA.png) adalah artefak yang sudah ada, bukan screenshot baru hasil audit. Laporan npm 0 kerentanan hanya hasil pemeriksaan advisori pada instalasi tersebut, bukan jaminan keamanan aplikasi.

## Evaluasi dashboard dan temuan utama

Dashboard memiliki hierarki informasi yang jelas pada artefak visual yang tersedia: identitas demo, kontrol periode, filter, KPI, grafik, rincian wilayah/tim, dan tabel. Definisi status eksklusif, selesai pertama, dan cutoff WIB sudah didokumentasikan serta sebagian diuji. Pilihan kartu/grafik diarahkan ke kumpulan baris yang sama di memori; CSV menggunakan seluruh subset, bukan hanya halaman yang terlihat, berdasarkan inspeksi source.

Prioritas perbaikan:

1. **P1 — fondasi D01:** lengkapi TypeScript/Zod dan kontrak filter/identitas; pindahkan agregasi/pagination ke API dengan bukti kesetaraan. Integrasikan TanStack Table, Recharts, dan shadcn bertahap sambil menjaga perilaku.
2. **P1 — CI dan bukti:** workflow saat ini berada di `landflow/.github/workflows`, sedangkan root Git adalah `SIMANTA`; selain lokasinya, npm/cache belum diarahkan ke subfolder. GitHub mencari workflow pada `.github/workflows` root repositori. Tetapkan bentuk repo sebelum mengklaim CI aktif. [Aturan workflow GitHub](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows).
3. **P1 — uji lintas lapisan:** `verify` belum mencakup browser maupun PostgreSQL server; test discovery saat ini juga tidak mencakup calon tes dalam subfolder integration/e2e.
4. **P1 sebelum data nyata/mutasi:** autentikasi/sesi, validasi tahap, runner migrasi, transaksi pada satu koneksi, dan audit masih harus dibangun pada milestone yang sesuai.
5. **P2 — ketepatan UI:** nilai nol pada grafik tetap tampil sebagai batang; input pencarian tidak mempunyai label eksplisit; reduced motion tidak mematikan animasi loading. Halaman/detail dapat menjadi tidak valid ketika hasil refresh menyusut; risiko ini belum direproduksi.

Rincian bukti, dampak, rekomendasi, dan kriteria penutupan tersedia dalam [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md). Roadmap dan batas pekerjaan berikutnya tersedia dalam [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md). Audit ini membentuk baseline baru; bukan bukti bahwa seluruh penerimaan D00 historis atau kesiapan produksi telah selesai.
