# SIMANTA | Penempatan folder dan file

Buka folder landflow sebagai root Codex. Seluruh perintah dijalankan dari root. Satu package.json dan satu lockfile dipakai bersama. Tidak ada folder cadangan untuk fitur yang belum dibuat. Jangan memasukkan .env, node_modules, dump database, hasil build atau data bidang aktual ke Git.

| Lokasi | Fungsi dan file yang ditempatkan |
|---|---|
| AGENTS.md | Aturan Codex, siklus kerja dan syarat selesai |
| README.md | Cara menjalankan demo dan koneksi PostgreSQL |
| package.json, package-lock.json | Perintah, dependensi dan versi instalasi |
| .env.example, .gitignore | Contoh konfigurasi dan batas file privat |
| .github/workflows/verify.yml | Pemeriksaan otomatis pada push dan pull request |
| apps/web/AGENTS.md | Aturan UI dan cara menguji perubahan tampilan |
| apps/web/index.html, vite.config.js | Entry HTML, Tailwind dan proxy API |
| apps/web/src/main.tsx | Root React dan QueryClientProvider |
| apps/web/src/style.css | Token visual, layout, tabel dan gerak |
| apps/web/src/components/ui/tabs.tsx | Pemilih periode dengan Radix |
| apps/web/src/features/dashboard/Dashboard.tsx | Filter, KPI, grafik, rincian dan CSV |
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

## Penambahan kode

Mulai dari file yang sudah menangani perilaku tersebut. Pisahkan modul jika ada tanggung jawab nyata atau pemakaian ulang; jangan membuat lapisan controller/service/repository hanya untuk meneruskan fungsi. `apps/api/src/auth.js` menangani sesi dan `apps/web/src/SessionGate.tsx` menangani login. Tes sesi ada di `tests/auth.test.js`. Typecheck frontend diatur oleh `tsconfig.json` dan dijalankan dalam verify.

Untuk perubahan KPI, mulai dari DASHBOARD.md, tes rekonsiliasi, kontrak, report.js dan Dashboard.tsx. SQL, seed, serta histori tidak berubah pada penyederhanaan SIMANTA.
