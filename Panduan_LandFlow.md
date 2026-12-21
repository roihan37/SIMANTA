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


---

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


---

# Pedoman Codex untuk LandFlow

## Konteks yang wajib dibaca

Mulai dari README.md dan docs/plans/active.md. Ikuti pedoman folder terdekat. Untuk angka atau tampilan baca docs/DASHBOARD.md. Untuk status, Excel dan data baca docs/WORKFLOW.md. Perubahan rancangan dicatat dalam docs/adr. Rancangan React + Express + PostgreSQL menggantikan Next.js pada PRD awal. Pertahankan satu akun bersama untuk target produksi. PIC merupakan data operasional.

## Siklus kerja per tugas

1. Periksa git status bila ada repo. Catat perubahan pengguna dan jangan menimpanya. Tentukan satu hasil terukur, perilaku sebelum perubahan, file terdampak, batas pekerjaan dan cara mengembalikan perubahan. Salin docs/plans/template.md untuk tugas baru.
2. Reproduksi kegagalan dengan data sintetis. Tambah uji yang gagal untuk bug atau aturan baru. Pertahankan definisi KPI dan batas WIB. Bila aturan belum disepakati, tandai sebagai asumsi dan isolasi fiturnya.
3. Implementasikan perubahan terkecil lintas kontrak, SQL, API dan UI yang diperlukan. Jangan mencampur pembaruan dependensi besar dengan perubahan domain. Jangan simpan data kantor, kredensial, atau file Excel nyata dalam repo.
4. Jalankan npm run verify dari root. Jika mengubah UI jalankan npm run dev dan cek skenario docs/QA.md. Perubahan SQL juga diuji terhadap PostgreSQL lokal terpisah sebelum rilis. Jangan mengganti tes dengan angka hardcode atau melemahkan validasi agar lolos.
5. Periksa diff dan file baru. Perbarui dokumentasi, sertakan hasil uji aktual, batas verifikasi dan langkah pemulihan. Pindahkan rencana yang selesai ke docs/plans/completed. Untuk kegagalan berulang, tambah uji regresi atau aturan mekanis di scripts/check.js.
6. Jangan deploy, mengubah layanan eksternal, atau menghapus data sebagai bagian dari pengembangan lokal.

## Batas dependensi

React hanya mengakses /api lewat HTTP dan packages/contracts. Express bertanggung jawab atas validasi, transaksi dan data. Kontrak bersama tidak bergantung pada aplikasi tertentu. Dilarang menyimpan konfigurasi PostgreSQL di frontend. Pemeriksaan otomatis dasar ada di scripts/check.js. Jangan menganggap pemeriksaan pola tersebut mencakup semua jenis impor.

## Prompt awal siap pakai

Baca AGENTS.md dan docs/plans/active.md. Kerjakan D01 saja. Buat uji untuk menyamakan semua ID pada kartu, tabel, dan ekspor dengan filter periode yang sama. Tunjukkan hasil sebelum dan sesudah. Pertahankan demo lokal. Jalankan npm run verify dan laporkan perubahan, bukti, risiko serta pekerjaan yang belum diuji.


---

# Spesifikasi laporan lintas periode

Tujuan utama adalah menjawab berapa bidang baru yang masuk, berapa yang berhasil, berapa masih tertahan, siapa PIC terakhir dan di tahap mana setiap berkas berada pada akhir periode. Semua tanggal memakai Asia/Jakarta.

| Pilihan | Isi grafik | Contoh batas awal inklusif dan akhir eksklusif |
|---|---|---|
| Harian | 24 jam, 00 sampai 23 | 15 Des 00.00 hingga 16 Des 00.00 |
| Bulanan | 28 sampai 31 hari | 1 Des hingga 1 Jan |
| Tahunan | Januari sampai Desember | 1 Jan hingga 1 Jan tahun selanjutnya |

Hari atau bulan tanpa aktivitas tampil nol. Demo memakai periode sintetis penuh. Pada produksi batasi akhir periode berjalan ke waktu server saat ini, tandai periode belum lengkap, kosongkan titik masa depan dan bandingkan hanya rentang setara.

## Definisi dan cara membaca

Ambil satu snapshot terakhir per bidang sebelum batas akhir. Total mencakup semua bidang sejak awal pencatatan hingga batas tersebut sesuai filter. Bidang yang masuk sebelum periode tetap ada. Lima status saling eksklusif menjumlah total. Progres kumulatif = 100 × selesai / total. Tampilkan N/A untuk penyebut nol.

| Kartu | Sumber demo |
|---|---|
| Belum mulai | Inventarisasi |
| Aktif | Pemetaan, QC, revisi, integrasi, pengembalian |
| Tertahan | Cari GS/SU |
| Selesai | Selesai setelah semua prasyarat |
| Belum tuntas | Ditutup karena dokumen belum ditemukan |
| Lewat tenggat | Bagian dari pencarian yang masih terbuka dan due sebelum cutoff |
| Masuk periode ini | Waktu pertama tercatat berada dalam periode |
| Selesai periode ini | Waktu pertama selesai berhasil berada dalam periode |

Jangan menjumlahkan snapshot antarbulan. Contoh satu bidang masuk Januari dan selesai Februari. Pada Maret tetap tercatat 1 selesai kumulatif, sementara penyelesaian Maret 0. Tren memakai tanggal pertama selesai. Pengajuan QC ulang tidak menggandakan angka. Filter tim dan PIC memakai penanggung jawab pada akhir periode. Untuk evaluasi produktivitas per orang gunakan pelaksana pada saat event sebagai laporan terpisah. Jika tim berubah, rekonsiliasi bulanan terhadap tahunan dilakukan tanpa filter tim atau dengan tim event yang tetap.

## Interaksi

Filter beririsan untuk kecamatan, kelurahan, KW awal, tim, PIC, tahap dan pencarian hak/SU/NIB. Kartu, batang, tahap dan kelompok membuka subset tabel. Semua hasil filter menghapus pilihan rincian. Reset menghapus filter, mempertahankan periode. Ekspor mengambil seluruh subset, 25 baris hanya batas halaman. Polling 30 detik di tab aktif. Tabel prototipe memuat 12 kolom.

## Kontrak demo

GET /api/dashboard?mode=month&date=2026-12-15. mode menerima day, month, year. date berupa tanggal lengkap tahun 2000 sampai 2099. Format atau tanggal tidak sah menghasilkan 400. Berhasil menghasilkan start, end eksklusif dan rows. Setiap baris memiliki parcel, identitas, wilayah, KW, tim, PIC, stage, status, note, updated, entered, done dan overdue. Timestamp tampilan lokal sampai menit. Perhitungan cutoff SQL tetap memakai presisi database.

## Target produksi setelah demo

- Bagikan objek filter kanonik dan asOf antar GET /api/v1/dashboard, /api/v1/parcels dan /api/v1/reports/export. Tambahkan bucket, metric, page dan pageSize. Agregasi dan paginasi di server. Setiap klik membawa filter yang sama. Tangani koreksi historis dengan versi laporan.
- Tambahkan tren periode sebelumnya, target bulanan/tahunan per wilayah dan KW, selisih terhadap target, antrean QC, riwayat revisi, durasi median, daftar pencarian melewati SLA, dokumen belum kembali, hasil perubahan KW terverifikasi dan ekspor XLSX. Target yang belum diberikan tampil “Belum ditetapkan”. Jangan memakai persentase rata-rata kelurahan sebagai persentase keseluruhan.
- Bedakan waktu kejadian dari waktu input. Baris impor tanpa tanggal terverifikasi dilaporkan sebagai saldo awal yang belum diketahui tanggalnya. Jangan mengarang tren historis dari status terakhir.


---

# Aturan domain dan batas sumber

## Alur produksi yang direncanakan

1. Inventarisasi KW awal, cetak per kelurahan, cari BT, SU atau GS dan validasi data.
2. BT yang belum dapat diverifikasi masuk penelusuran. Diagram membuka kemungkinan lanjut tanpa BT. Simpan sebagai tertahan sampai prosedur pengecualian dikonfirmasi.
3. GS/SU belum tersedia masuk antrean pencarian dua hari. Simulasi memakai 48 jam kalender. Kebijakan hari kerja masih terbuka. Waktu lewat memberi tanda dan tidak otomatis menutup. Jika gagal, catat alasan dan pengembalian fisik sebelum penutupan belum tuntas.
4. Bagikan arsip SU dan pilih tim/PIC. Catat scan, digitasi, plotting dan landing. QC gagal memerlukan alasan, koordinasi, persiapan lapangan, pengecekan, pengukuran dan penataan batas, plotting ulang dan siklus QC baru.
5. QC lulus membuka pencatatan integrasi KKP manual. Catat hasil, KW awal/akhir, bukti pengarsipan dan konfirmasi fisik. Pisahkan peningkatan kualitas terverifikasi dari penyelesaian administratif.

Demo merangkum alur menjadi sembilan label dan hanya membaca snapshot. Tabel work_event menyimpan satu keadaan penuh per bidang dan waktu. Produksi perlu ID kejadian, waktu efektif, waktu pencatatan, urutan deterministik, histori koreksi serta validasi setiap transisi.

## Penempatan 19 kolom Excel

| Kolom | Tujuan data |
|---|---|
| A | Nomor tampilan, bukan ID |
| B sampai F | Nomor hak, nomor SU, NIB sebagai teks, kelurahan, kecamatan |
| G dan H | Hasil pencarian BT/SU oleh arsip |
| I dan J | Sudah entri atau belum, terima alias SUDAN ENTRI |
| K dan L | Verifikasi BT/SU oleh admin grafis |
| M dan N | Plotting dan cek lapangan |
| O dan P | Landing dan revisi, simpan keputusan QC terpisah |
| Q dan R | Kembali ke arsip atau masih di pemetaan |
| S | Catatan sumber |

Header Sheet1 baris 2 dan 3. Preview terlebih dahulu, jangan mengartikan sel kosong sebagai tidak tersedia. Konfirmasi tanda yang bertentangan. Pertahankan angka nol di depan dan deteksi duplikat tanpa menimpa. Minta KW awal, PIC, tanggal dan status individual BT/SU/GS dari input tambahan. Template sumber belum berisi data pekerjaan. Tampilan ringkas, tampilan 19 kolom dan laporan detail harus memakai ID internal yang sama.

## Akun produksi

Satu akun bersama, sesi tiap perangkat, tanpa registrasi publik. Pilihan nama pelaksana pada mutasi hanya deklarasi. Simpan perubahan, alasan, waktu, sesi nonrahasia dan nama yang dipilih. Validasi izin internal sebelum menyimpan data nyata. Syarat rilis meliputi autentikasi di server, proteksi sesi, validasi impor, backup dan uji pemulihan. Demo lokal belum memiliki fungsi ini.


---

# Urutan implementasi

| ID | Hasil yang harus terlihat | Bukti selesai |
|---|---|---|
| D00 | Prototipe pemilihan periode, grafik, tabel dan CSV sintetis | npm run verify dan cek browser |
| D01 | Agregasi server, filter bersama dan pagination | ID dari KPI, tabel dan ekspor identik untuk tiap filter, termasuk halaman kedua |
| D02 | Autentikasi akun bersama, sesi per perangkat dan daftar PIC | Tanpa sesi ditolak, dua sesi independen, nama pilihan tercatat |
| D03 | Bidang, wilayah dan impor XLSX | Preview header dua tingkat, validasi duplikat, nol di depan dan KW belum diketahui |
| D04 | Transisi, arsip, QC, survei dan pencatatan KKP | Dua siklus QC tersimpan, perubahan bersamaan menghasilkan satu 409, berkas gagal terpisah |
| D05 | Dashboard rinci, shadcn/ui, perbandingan target dan laporan | Grafik periode berjalan, daftar hambatan, ekspor XLSX 19 kolom dan akses keyboard |
| D06 | Uji penerimaan dan kesiapan operasional | Uji PostgreSQL asli, backup/restore, pemeriksaan akses dan persetujuan pemilik proses |

D00 tersedia. D01 merupakan tugas berikutnya. Pertahankan API demo sampai uji kesetaraan berhasil. Rollback D01 dengan kembali ke endpoint demo dan menonaktifkan pemanggilan v1. Jangan menghapus data. Selesaikan D02 sebelum menyambungkan data aktual.


---

# Pemeriksaan sebelum penggabungan

Jalankan npm ci lalu npm run verify. GitHub Actions mengulang langkah ini untuk push dan pull request. Bila gagal, catat masukan minimal, perbaiki penyebab dan jalankan ulang seluruh pemeriksaan. Build terkompilasi tidak membuktikan interaksi berfungsi.

| Skenario manual | Hasil yang diharapkan |
|---|---|
| 15 Desember 2026 lalu Harian | 24 kelompok jam, 1 bidang selesai periode itu |
| Desember 2026 lalu Bulanan | 31 kelompok hari, 30 selesai |
| Tahun 2026 | 12 kelompok bulan, 362 selesai |
| Ubah kecamatan | Pilihan kelurahan lama dibersihkan |
| Klik rincian lalu ekspor | Jumlah baris CSV tanpa header sama dengan jumlah pilihan, termasuk halaman lain |
| Periode tahun 2020 | Tidak ada data, progres N/A |
| Hentikan API dan tekan segarkan | Pesan gagal, jangan mengganti data lama dengan nol |
| Lebar 390 dan 1440 px | Tabel dapat digulir, tidak ada bagian halaman yang terpotong |

Target pengujian produksi yang belum diukur adalah p95 daftar dan dashboard di bawah dua detik pada 10.000 bidang dan 10 sesi. Uji kondisi kosong, konflik versi, kegagalan server, zona waktu, akses tanpa sesi, riwayat QC, validasi impor dan pemulihan cadangan. Catat volume, versi database, hasil aktual serta tanggal pengujian.
