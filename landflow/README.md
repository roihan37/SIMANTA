# SIMANTA | Monitoring KW 456

Prototipe baca-saja untuk meninjau progres 1.800 bidang sintetis. Paket ini menyediakan kode awal dan harness engineering untuk Codex. Gunakan Node.js 24 dan npm dari direktori landflow yang berisi package.json. Jangan menyalin node_modules dari perangkat lain.

## Jalankan dalam dua menit tanpa instalasi server basis data

```sh
npm ci
npm run verify
npm run dev
```

Buka http://127.0.0.1:5173 di browser. Biarkan terminal aktif. Tekan Ctrl+C untuk berhenti. Demo memakai mesin PostgreSQL tertanam PGlite di memori, diisi ulang saat API dimulai. Port Express 4100. Jika tampilan kosong, periksa kedua port dan log proses API. Instalasi npm membutuhkan internet.

Pilih Desember 2026 untuk melihat 30 bidang selesai bulan itu. Klik kartu Selesai periode ini, lalu bandingkan dengan Tahunan 2026 (362). Pilih 15 Desember untuk melihat 1 penyelesaian. Klik batang grafik, tahapan, kelurahan atau tim untuk membuka rincian. Ekspor CSV mengambil semua hasil pilihan, termasuk halaman berikutnya. Impor CSV sebagai teks untuk menjaga nol di depan nomor hak.

## PostgreSQL lokal melalui Docker

Gunakan basis data demo baru dan kosong. Hindari memakai alamat server kantor. Contoh untuk Bash atau zsh dari root proyek.

```sh
export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
printf 'DATABASE_URL=postgresql://landflow:%s@127.0.0.1:5432/landflow_demo\n' "$POSTGRES_PASSWORD" > .env.local-demo
docker compose -f infra/compose.yaml up -d --wait
export DATABASE_URL="$(cut -d= -f2- .env.local-demo)"
npm run db:init -- --demo
# Atur akun bersama sesuai bagian Konfigurasi sebelum menjalankan API.
npm run dev
```

Simpan nilai password lokal untuk volume yang sama. Pada terminal baru cukup ekspor DATABASE_URL dari berkas lokal seperti di atas jika container sudah berjalan. Alternatif PostgreSQL yang sudah tersedia, salin .env.example menjadi .env dan sesuaikan URL database kosong, kemudian jalankan db:init dengan --demo. Tanpa --demo hanya skema dibuat. Hapus variabel DATABASE_URL dari sesi dan pindahkan .env untuk kembali ke PGlite. Jangan commit file konfigurasi rahasia.

## Batas paket

Aplikasi monitoring baca-saja; form mutasi dan impor XLSX belum tersedia. React TypeScript, Vite, Tailwind, komponen lokal bergaya shadcn/ui berbasis Radix Tabs, TanStack Query, Express dan PostgreSQL tetap digunakan. Backend dan kontrak masih JavaScript. Tabel demo menampilkan seluruh data simulasi yang cocok dengan filter. Tampilan Excel 19 kolom dijelaskan di docs/WORKFLOW.md.

Baca AGENTS.md, docs/FOLDERS.md dan docs/plans/active.md sebelum mengembangkan. Gunakan npm run verify setelah setiap perubahan. Jika instalasi gagal, pastikan Node 24 dan registry npm dapat diakses. Jangan menghapus lockfile untuk melewati pemeriksaan.

## Navigasi dan akun bersama

Enam menu berbagi periode dan filter: Dashboard, Data Bidang, Monitoring, Laporan, Master Data, Pengaturan. Dashboard menyediakan harian/bulanan/tahunan, KPI, grafik, rincian hasil klik dan CSV seluruh subset. Master Data menampilkan referensi dari laporan yang tersedia, belum CRUD master. Pengaturan menyediakan informasi aplikasi dan logout.

Konfigurasi `.env`: `SHARED_USERNAME`, `SHARED_PASSWORD` minimal 16 karakter dan `SESSION_SECRET` acak minimal 32 karakter. Jangan memakai nilai contoh sebagai kredensial. Semua pengguna memakai akun yang sama; sesi tiap perangkat terpisah selama delapan jam. PIC tetap data operasional. Koneksi `DATABASE_URL` mewajibkan ketiga konfigurasi tersebut; konfigurasi parsial menghentikan startup. Tanpa DATABASE_URL dan akun, hanya demo sintetis lokal yang dibuka tanpa login.

Cookie sesi HttpOnly dan SameSite Strict; login dibatasi sepuluh kegagalan per menit secara global. Penyimpanan sesi masih di memori satu proses: restart mewajibkan login kembali. Ini belum siap produksi: siapkan penyimpanan sesi persisten dan HTTPS/proxy terpercaya sebelum penggunaan operasional. `NODE_ENV=production` memakai cookie Secure. Jangan mengekspos server pengembangan ke jaringan publik. Akun bersama tidak memberikan atribusi identitas operator individual.

Nama direktori `landflow` dan identitas database/volume lama sengaja dipertahankan untuk kompatibilitas data. Branding produk adalah **SIMANTA — Sistem Monitoring Data Pertanahan**.
