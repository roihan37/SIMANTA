# LandFlow | Penempatan folder dan file

Buka folder landflow sebagai root Codex. Seluruh perintah dijalankan dari root. Satu package.json dan satu lockfile dipakai bersama. Folder pengembangan yang belum berisi kode ditandai README.md. Jangan memasukkan .env, node_modules, dump database, hasil build atau data bidang aktual ke Git.

| Lokasi | Fungsi dan file yang ditempatkan |
|---|---|
| AGENTS.md | Aturan Codex, siklus kerja dan syarat selesai |
| README.md | Cara menjalankan demo dan koneksi PostgreSQL |
| package.json, package-lock.json | Perintah, dependensi dan versi instalasi |
| .env.example, .gitignore | Contoh konfigurasi dan batas file privat |
| .github/workflows/verify.yml | Pemeriksaan otomatis pada push dan pull request |
| apps/web/AGENTS.md | Aturan UI dan cara menguji perubahan tampilan |
| apps/web/index.html, vite.config.js | Entry HTML, Tailwind dan proxy API |
| apps/web/src/main.jsx | Root React dan QueryClientProvider |
| apps/web/src/style.css | Token visual, layout, tabel dan gerak |
| apps/web/src/components/ui/tabs.jsx | Pemilih periode dengan Radix |
| apps/web/src/features/dashboard/Dashboard.jsx | Filter, KPI, grafik, rincian dan CSV |
| apps/web/src/features/dashboard/metrics.js | Pembagian waktu dan pengelompokan data demo |
| apps/api/AGENTS.md | Aturan Express, SQL dan transaksi |
| apps/api/src/server.js | Startup Express lokal pada port 4100 |
| apps/api/src/app.js | Endpoint, validasi dan penanganan kesalahan |
| apps/api/src/db/index.js | Koneksi pg atau PGlite dan inisialisasi demo |
| apps/api/src/modules/dashboard/report.js | Query histori dan snapshot akhir periode |
| packages/contracts/index.js | Kolom, lima status, validasi dan batas periode |
| database/migrations/001.sql | Tabel work_event dan indeks |
| database/seeds/demo.sql | Data simulasi yang dapat dibuat ulang |
| database/AGENTS.md | Kebijakan migrasi dan histori |
| infra/compose.yaml | PostgreSQL lokal dengan volume persisten |
| scripts/init.js, scripts/check.js | Persiapan basis data dan pemeriksaan struktur |
| tests/dashboard.test.js | Pengujian API, periode, data dan agregasi |
| docs/adr, docs/plans | Keputusan arsitektur, urutan implementasi dan template tugas |
| docs/DASHBOARD.md, WORKFLOW.md, QA.md | Kontrak angka, alur domain, Excel dan pemeriksaan manual |

## Cara menambah fitur

Contoh fitur QC. Simpan halaman di apps/web/src/features/qc/QcPage.jsx, komponen khusus di subfolder components, pemanggilan HTTP di api.js dan filter di hooks. Di apps/api/src/modules/qc tempatkan routes.js untuk rute, controller.js untuk HTTP, service.js untuk keputusan dan transaksi, repository.js untuk SQL. Kontrak validasi yang dipakai bersama berada di packages/contracts/qc.js. Tambah migrasi bernomor di database/migrations dan tes integrasi di tests/integration. Komponen UI yang benar-benar dipakai beberapa fitur dipindahkan ke components/shared.

Untuk perubahan KPI, mulai dari docs/DASHBOARD.md dan tes rekonsiliasi, lalu packages/contracts, query report.js dan Dashboard.jsx. Untuk perubahan tampilan saja, hindari mengubah skema atau status. Untuk perubahan status kerja, cek docs/WORKFLOW.md terlebih dahulu.

## Folder cadangan untuk pengembangan

- `apps/web/src/features/auth/` untuk Login akun bersama dan sesi perangkat
- `apps/web/src/features/parcels/` untuk Identitas bidang dan pencarian
- `apps/web/src/features/documents/` untuk BT, SU, GS dan tenggat
- `apps/web/src/features/workflow/` untuk Transisi dan histori
- `apps/web/src/features/assignments/` untuk Penugasan dan pergantian PIC
- `apps/web/src/features/mapping/` untuk Scan, digitasi dan plotting
- `apps/web/src/features/qc/` untuk Keputusan dan siklus revisi
- `apps/web/src/features/field/` untuk Survei dan pengukuran
- `apps/web/src/features/kkp/` untuk Pencatatan integrasi manual
- `apps/web/src/features/archives/` untuk Serah terima fisik
- `apps/web/src/features/imports/` untuk Pratinjau dan validasi Excel
- `apps/web/src/features/reports/` untuk Laporan dan ekspor XLSX
- `apps/web/src/features/master/` untuk Wilayah, tim dan petugas
- `apps/web/src/features/audit/` untuk Riwayat perubahan
- `apps/api/src/modules/auth/` untuk Login akun bersama dan sesi perangkat
- `apps/api/src/modules/parcels/` untuk Identitas bidang dan pencarian
- `apps/api/src/modules/documents/` untuk BT, SU, GS dan tenggat
- `apps/api/src/modules/workflow/` untuk Transisi dan histori
- `apps/api/src/modules/assignments/` untuk Penugasan dan pergantian PIC
- `apps/api/src/modules/mapping/` untuk Scan, digitasi dan plotting
- `apps/api/src/modules/qc/` untuk Keputusan dan siklus revisi
- `apps/api/src/modules/field/` untuk Survei dan pengukuran
- `apps/api/src/modules/kkp/` untuk Pencatatan integrasi manual
- `apps/api/src/modules/archives/` untuk Serah terima fisik
- `apps/api/src/modules/imports/` untuk Pratinjau dan validasi Excel
- `apps/api/src/modules/reports/` untuk Laporan dan ekspor XLSX
- `apps/api/src/modules/master/` untuk Wilayah, tim dan petugas
- `apps/api/src/modules/audit/` untuk Riwayat perubahan
- `apps/web/src/components/shared/` untuk Komponen lintas fitur
- `apps/web/src/layouts/` untuk Sidebar dan header
- `apps/web/src/lib/` untuk Klien HTTP dan format Indonesia
- `apps/api/src/middleware/` untuk Sesi, validasi dan log permintaan
- `tests/integration/` untuk Uji transaksi dengan PostgreSQL
- `tests/e2e/` untuk Uji browser otomatis
- `docs/plans/completed/` untuk Rencana selesai serta bukti pengujian
