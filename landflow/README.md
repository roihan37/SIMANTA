# LandFlow | Monitoring KW 456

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
npm run dev
```

Simpan nilai password lokal untuk volume yang sama. Pada terminal baru cukup ekspor DATABASE_URL dari berkas lokal seperti di atas jika container sudah berjalan. Alternatif PostgreSQL yang sudah tersedia, salin .env.example menjadi .env dan sesuaikan URL database kosong, kemudian jalankan db:init dengan --demo. Tanpa --demo hanya skema dibuat. Hapus variabel DATABASE_URL dari sesi dan pindahkan .env untuk kembali ke PGlite. Jangan commit file konfigurasi rahasia.

## Batas paket

Prototipe lokal tanpa login, tanpa form mutasi atau impor XLSX. Jangan mengekspos port atau memakai data sebenarnya. Demo menggunakan React JSX, Vite, Tailwind, Radix UI dengan gaya shadcn/ui, TanStack Query, Express dan SQL melalui pg. Komponen resmi shadcn/ui dan migrasi TypeScript bertahap masuk rencana pengembangan. Tabel demo menampilkan seluruh data simulasi yang cocok dengan filter. Tampilan Excel 19 kolom dijelaskan di docs/WORKFLOW.md.

Baca AGENTS.md, docs/FOLDERS.md dan docs/plans/active.md sebelum mengembangkan. Gunakan npm run verify setelah setiap perubahan. Jika instalasi gagal, pastikan Node 24 dan registry npm dapat diakses. Jangan menghapus lockfile untuk melewati pemeriksaan.
