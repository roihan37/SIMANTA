# Pembaruan implementasi SIMANTA — 22 Desember 2026

Satu package.json dan lockfile. Frontend React TypeScript/Vite/Tailwind menggunakan TanStack Query dan komponen Radix Tabs bergaya shadcn/ui. Satu dashboard/report/filter melayani enam tampilan tanpa menduplikasi perhitungan. Express menggunakan express-session untuk satu akun bersama; konfigurasi wajib untuk DATABASE_URL. PostgreSQL dan query histori tidak berubah. Sesi memori satu proses, restart mengakhiri sesi; belum cocok untuk deployment produksi. Folder placeholder dihapus; lapisan baru hanya dibuat bila diperlukan.

Catatan audit sebelumnya dipertahankan di bawah sebagai baseline historis; pernyataan yang berbeda mengikuti pembaruan ini.

---

# Arsitektur SIMANTA

Audit: 21 Desember 2026. Dokumen ini membedakan implementasi yang tersedia dari rancangan berikutnya. SIMANTA saat ini adalah prototipe dashboard baca-saja untuk data sintetis KW 4, 5, dan 6. Rancangan produksi di bawah belum diimplementasikan dan tidak menjadi bukti kesiapan produksi.

Status fitur serta hasil verifikasi aktual ada di [PROJECT_STATUS.md](PROJECT_STATUS.md), urutan pekerjaan di [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md), dan temuan beserta prioritasnya di [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md). Aturan domain tetap mengacu pada [WORKFLOW.md](WORKFLOW.md), kontrak angka pada [DASHBOARD.md](DASHBOARD.md), dan keputusan stack yang sudah dicatat pada [ADR 001](adr/001-stack.md).

## 1. Batas repositori dan paket aktual

Pada lingkungan audit, root Git adalah direktori `SIMANTA/`, sedangkan paket aplikasi berada di `SIMANTA/landflow/`. Seluruh perintah npm dalam dokumentasi SIMANTA harus dijalankan dari `landflow/`.

Struktur `apps/` dan `packages/` merupakan pembagian kode secara logis. Proyek mempunyai **satu** [package.json](../package.json) dan satu lockfile, tanpa deklarasi npm workspaces maupun package manifest terpisah untuk web, API, dan contracts. Karena itu, proyek belum merupakan kumpulan paket yang dibangun atau dirilis secara independen.

| Lokasi relatif terhadap `landflow/` | Tanggung jawab aktual                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| `apps/web/`                         | React JSX, Vite, tampilan dashboard, filter lokal, agregasi, grafik, tabel, dan CSV   |
| `apps/api/`                         | Express, satu endpoint baca dashboard, query snapshot, dan pemilihan adapter database |
| `packages/contracts/index.js`       | Lima status, definisi 12 kolom tabel/CSV, dan fungsi batas periode                    |
| `database/`                         | Satu migrasi skema dan satu seed sintetis                                             |
| `scripts/`                          | Inisialisasi database dan pemeriksaan batas impor dasar                               |
| `tests/`                            | Tes Node/Supertest terhadap PGlite; folder integrasi dan E2E masih placeholder        |
| `infra/compose.yaml`                | Definisi PostgreSQL 17 lokal dengan volume persisten                                  |
| `docs/`                             | Pedoman domain, dashboard, QA, ADR, dan rencana implementasi                          |

Modul auth, parcels, documents, workflow, assignments, mapping, QC, field, KKP, archives, imports, reports, master, dan audit baru berupa folder README. Nama folder tidak menandakan fitur sudah tersedia.

Workflow tersedia di [`landflow/.github/workflows/verify.yml`](../.github/workflows/verify.yml). Dengan root Git aktual `SIMANTA/`, lokasi itu bukan `.github/workflows/` di root Git. Selain itu, langkah npm pada workflow belum menentukan `working-directory: landflow`. Penetapan root repositori dan lokasi workflow perlu diselesaikan sebelum mengandalkan CI; keberadaan file workflow belum membuktikan CI berjalan pada tata letak sekarang.

## 2. Aliran aplikasi yang sudah tersedia

```mermaid
flowchart LR
    U[Browser: React dan TanStack Query] -->|HTTP /api/dashboard| V[Vite proxy: pengembangan]
    V --> A[Express: validasi periode]
    A --> R[Report: snapshot histori]
    R --> D{DATABASE_URL tersedia?}
    D -->|Ya| P[pg Pool]
    P --> S[(PostgreSQL server)]
    D -->|Tidak| L[(PGlite dalam memori)]
    M[Migrasi 001 dan seed demo] -->|Startup demo| L
    C[Kontrak bersama] -.-> U
    C -.-> A
    C -.-> R
```

1. [`main.jsx`](../apps/web/src/main.jsx) memasang React dan `QueryClientProvider`.
2. [`Dashboard.jsx`](../apps/web/src/features/dashboard/Dashboard.jsx) memanggil API berdasarkan `mode` dan `date`, dengan interval refetch 30 detik dan satu retry. Filter wilayah, KW, tim, PIC, tahap, dan pencarian diterapkan pada hasil lengkap di browser.
3. [`app.js`](../apps/api/src/app.js) memvalidasi periode, kemudian memanggil [`report.js`](../apps/api/src/modules/dashboard/report.js). Pembuatan app dipisahkan dari [`server.js`](../apps/api/src/server.js), sehingga Supertest dapat memakai app tanpa menjalankan entry server.
4. Report memilih snapshot terakhir setiap bidang sebelum cutoff dan menurunkan status, waktu masuk pertama, waktu selesai pertama, serta penanda overdue.
5. Browser menjalankan [`metrics.js`](../apps/web/src/features/dashboard/metrics.js), menyusun kelompok KPI/grafik/rincian, menampilkan 25 baris per halaman, dan membuat CSV seluruh subset terpilih. Tidak ada endpoint CSV atau pagination server saat ini.

Grafik aktual berupa elemen HTML/CSS, tabel berupa tabel HTML, dan pemilih periode memakai komponen Radix. Ini belum implementasi Recharts, TanStack Table, atau setup shadcn/ui yang diminta sebagai stack target.

## 3. Batas tanggung jawab dan dependensi

Aturan dalam [AGENTS.md](../AGENTS.md) tetap berlaku:

- Web mengakses data melalui HTTP `/api` dan mengimpor definisi bersama dari `packages/contracts`; konfigurasi database tidak boleh berada di frontend.
- API bertanggung jawab atas validasi, query, serta transaksi dan aturan mutasi ketika fitur tersebut dibangun.
- Contracts harus bebas dari ketergantungan terhadap aplikasi, React, driver PostgreSQL, atau API Node.
- SQL ditempatkan di backend; perubahan kontrak harus dikoordinasikan dengan konsumen frontend.

[`scripts/check.js`](../scripts/check.js) menjaga sebagian batas tersebut memakai pola teks. Pemeriksaan saat ini hanya mencakup `.js/.jsx` dan tidak menganalisis seluruh kemungkinan impor. Saat TypeScript ditambahkan, cakupan `.ts/.tsx` dan pemeriksaan dependensi perlu diperluas; lulus pemeriksaan sekarang tidak membuktikan seluruh batas arsitektur terjaga.

Backend demo belum memisahkan routes/controller/service/repository secara penuh. Untuk satu operasi baca, query terkonsentrasi dalam modul dashboard masih mudah ditinjau. Pemisahan tersebut menjadi kebutuhan ketika mutasi dan aturan lintas entitas ditambahkan, sesuai contoh di [FOLDERS.md](FOLDERS.md).

## 4. Kontrak HTTP, waktu, dan KPI aktual

### HTTP

Endpoint yang tersedia:

```text
GET /api/dashboard?mode=month&date=2026-12-15
```

`mode` menerima `day`, `month`, atau `year`; `date` berupa tanggal kalender lengkap tahun 2000–2099. Validasi menggunakan fungsi JavaScript bersama, belum schema Zod. Input tidak valid menghasilkan HTTP 400 dengan pesan `Periode tidak valid`. Respons berhasil berisi `{ start, end, rows }` dengan `Cache-Control: no-store`. Kesalahan pemrosesan diteruskan ke handler Express yang memberi HTTP 500 dengan pesan umum `Gagal memuat`, tanpa detail database pada respons.

Setiap row memuat `parcel`, identitas, wilayah, `kw`, `team`, `pic`, `stage`, `note`, `updated`, `entered`, `done`, `overdue`, dan `status`. `done` dapat bernilai null. Timestamp respons merupakan teks lokal WIB sampai menit sesuai kontrak demo; tipe timestamp terstruktur untuk API berikutnya belum ditetapkan.

### Cutoff WIB

Fungsi `period()` menentukan awal kalender inklusif dan akhir eksklusif. SQL mengubah tanggal akhir menjadi tengah malam `Asia/Jakarta` dan memilih `at_time < cutoff`. Dengan demikian, event tepat pukul 00.00 WIB pada hari berikutnya masuk periode berikutnya. Presisi seleksi tetap menggunakan timestamp database sebelum pemformatan teks respons.

Demo memakai keseluruhan periode sintetis, termasuk ketika periode itu melampaui waktu sekarang. Batas `asOf` waktu server, penanda periode belum lengkap, serta pengosongan titik masa depan adalah target produksi yang sudah dicatat dalam [DASHBOARD.md](DASHBOARD.md), belum perilaku aktual.

### Definisi angka yang harus dipertahankan

| Ukuran              | Definisi demo                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| Total bidang        | Satu snapshot terakhir per bidang sebelum akhir periode, termasuk bidang yang masuk sebelum awal periode       |
| Belum mulai         | Tahap `Inventarisasi`                                                                                          |
| Tertahan            | Tahap `Cari GS/SU`                                                                                             |
| Selesai             | Tahap `Selesai` pada snapshot akhir                                                                            |
| Belum tuntas        | Tahap `Belum tuntas` pada snapshot akhir                                                                       |
| Aktif               | Tahap lain; kode saat ini juga memasukkan nilai tahap tak dikenal ke kelompok ini                              |
| Masuk periode ini   | Waktu pencatatan pertama bidang berada dalam `[start, end)`                                                    |
| Selesai periode ini | Waktu pertama bidang mencapai `Selesai` berada dalam `[start, end)`; penyelesaian berulang tidak dihitung lagi |
| Lewat tenggat       | Snapshot masih `Cari GS/SU` dan `due` lebih kecil daripada cutoff akhir periode                                |
| Progres kumulatif   | `100 × selesai / total`; penyebut nol menghasilkan `N/A`                                                       |

Lima status utama harus saling eksklusif dan menjumlah total. Snapshot antarbulan tidak boleh dijumlahkan sebagai total tahunan. Filter tim/PIC menggunakan penanggung jawab pada akhir periode; produktivitas berdasarkan pelaksana saat event membutuhkan laporan berbeda. Status awal KW 4–6 belum membuktikan peningkatan kualitas KW akhir karena atribut hasil itu belum tersedia.

Bucket grafik harian berjumlah 24 jam, bulanan mengikuti jumlah hari, dan tahunan berjumlah 12 bulan. KPI, rincian, dan CSV saat ini dihitung dari subset browser yang sama. Milestone D01 harus menjaga kesetaraan ID tersebut saat perhitungan dipindahkan ke server.

## 5. Desain database aktual

### Tabel `work_event`

[`001.sql`](../database/migrations/001.sql) membuat satu tabel yang menyimpan snapshot lengkap setiap kali keadaan bidang berubah.

| Kolom     | Tipe dan batas              | Makna aktual                                                        |
| --------- | --------------------------- | ------------------------------------------------------------------- |
| `parcel`  | `int NOT NULL`              | ID internal bidang sintetis, berulang pada histori bidang yang sama |
| `at_time` | `timestamptz NOT NULL`      | Waktu snapshot; belum memisahkan waktu efektif dan waktu input      |
| `hak`     | `text NOT NULL`             | Nomor hak, mempertahankan nol di depan                              |
| `su`      | `text`, nullable            | Nomor SU                                                            |
| `nib`     | `text`, nullable            | NIB                                                                 |
| `kel`     | `text NOT NULL`             | Nama kelurahan pada snapshot                                        |
| `kec`     | `text NOT NULL`             | Nama kecamatan pada snapshot                                        |
| `kw`      | `int NOT NULL`, `CHECK 4–6` | KW awal untuk filter demo                                           |
| `team`    | `text NOT NULL`             | Nama tim pada snapshot                                              |
| `pic`     | `text NOT NULL`             | Nama PIC pada snapshot                                              |
| `stage`   | `text NOT NULL`             | Label tahap; belum dibatasi daftar nilai/aturan transisi            |
| `note`    | `text NOT NULL DEFAULT ''`  | Catatan snapshot                                                    |
| `due`     | `timestamptz`, nullable     | Tenggat pencarian untuk perhitungan overdue                         |

Primary key adalah **`(parcel, at_time)`**. Indeks tambahan `event_time` mencakup `at_time`. Tidak ada tabel induk bidang, foreign key wilayah/tim/PIC, constraint keunikan identitas lintas bidang, atau entitas dokumen/QC yang terpisah.

Snapshot lengkap memudahkan laporan keadaan akhir periode dan menjaga nama penanggung jawab historis tanpa join tambahan. Konsekuensinya adalah pengulangan atribut, tidak adanya jaminan konsistensi referensi antar-snapshot, dan kebutuhan membaca histori untuk memperoleh keadaan akhir. Primary key mencegah dua kejadian bidang pada timestamp identik; belum ada event ID atau urutan independen untuk kebutuhan produksi. Indeks yang tersedia belum dapat dinyatakan cukup atau tidak cukup tanpa pengukuran terhadap PostgreSQL dan volume target.

Nilai `stage` bebas merupakan risiko kualitas data: pemetaan status API menganggap semua tahap yang tidak dikenali sebagai `Aktif`. Validasi kontrak dan database harus diselaraskan sebelum ingest atau mutasi dibuka. Ini bukan bukti bahwa seed sintetis saat ini mengandung tahap salah.

### Koneksi, migrasi, dan seed

[`connect()`](../apps/api/src/db/index.js) memilih `pg.Pool` jika `DATABASE_URL` tersedia. Pada jalur ini, startup API tidak otomatis menjalankan migrasi. Tanpa URL, aplikasi membuat PGlite dalam memori, menjalankan migrasi dan seed, lalu kehilangan data demo ketika proses berhenti.

Runner `init()` secara eksplisit menjalankan `migrations/001.sql`, kemudian `seeds/demo.sql` bila diminta. Belum ada ledger migrasi, checksum, discovery berurutan, atau transaksi yang membungkus keseluruhan rangkaian berkas. `CREATE ... IF NOT EXISTS` memungkinkan inisialisasi berulang tetapi tidak mendeteksi drift skema.

[`scripts/init.js`](../scripts/init.js) mewajibkan `DATABASE_URL`; `npm run db:init` membuat skema, sedangkan tambahan `-- --demo` memasukkan seed. [`demo.sql`](../database/seeds/demo.sql) menghasilkan histori untuk 1.800 ID bidang sintetis dan menggunakan `ON CONFLICT DO NOTHING`. Perintah seed tidak memverifikasi bahwa database kosong, sehingga hanya boleh diarahkan ke database demo terpisah sesuai README.

Migrasi yang sudah terpakai tidak boleh diubah. Perubahan berikutnya harus menambah nomor baru, didaftarkan pada runner, disertai kompatibilitas dan langkah pemulihan, serta diuji pada database kosong dan database berisi contoh; lihat [database/AGENTS.md](../database/AGENTS.md).

## 6. Rancangan target — belum diimplementasikan

### D01: kontrak laporan dan pemrosesan server

Target yang sudah dinyatakan dalam dokumentasi adalah kontrak filter kanonik dan `asOf` bersama untuk `/api/v1/dashboard`, `/api/v1/parcels`, dan `/api/v1/reports/export`, dengan bucket, metric, page, serta pageSize. Server akan menjadi sumber agregasi dan pagination. Browser tetap menangani state interaksi, rendering, serta cache TanStack Query.

Kontrak ini perlu schema Zod, tipe TypeScript, semantik null/error yang jelas, dan pengujian kesetaraan himpunan ID. `asOf` saja tidak menyelesaikan perubahan laporan akibat koreksi historis; strategi versi laporan juga perlu ditetapkan. Endpoint demo dipertahankan sampai bukti kesetaraan tercapai, sesuai [rencana aktif](plans/active.md).

### Sebelum D03/D04: model domain dan transaksi

Model berikut merupakan arah rancangan untuk ditinjau, bukan skema yang sudah disepakati atau migrasi yang telah dibuat:

| Kelompok domain            | Kebutuhan yang harus dimodelkan                                                                                                                     |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bidang dan wilayah         | ID bidang stabil, nomor hak/SU/NIB sebagai teks, referensi kecamatan–kelurahan, KW awal serta hasil KW akhir terverifikasi                          |
| Dokumen dan arsip          | BT/SU/GS terpisah, pencarian/verifikasi, tenggat, alasan, dan serah terima fisik                                                                    |
| Tim/PIC dan penugasan      | Referensi master, histori penanggung jawab, waktu efektif pergantian                                                                                |
| Workflow, QC, dan lapangan | Transisi sah, alasan revisi, beberapa siklus QC, pekerjaan lapangan, dan integrasi KKP manual                                                       |
| Impor                      | Batch, asal baris, preview, hasil validasi, konflik duplikat, dan tanggal yang belum diketahui                                                      |
| Histori dan audit          | ID event, waktu efektif/pencatatan, urutan deterministik, koreksi, versi, sesi nonrahasia, nama pelaksana yang dideklarasikan, dan alasan perubahan |

Layanan mutasi perlu transaksi atomik untuk perubahan domain, pemeriksaan `expectedVersion`, dan pencatatan audit. Adapter `pg` sekarang hanya mengekspos `pool.query`, `exec`, dan `close`. Sebelum mutasi pertama, sediakan mekanisme transaksi yang memperoleh satu client dan mempertahankan **koneksi yang sama** untuk seluruh operasi sampai commit/rollback, kemudian selalu melepas client. Memanggil `BEGIN` dan operasi berikutnya melalui `pool.query` secara terpisah bukan jaminan satu koneksi. Jalur PGlite dan PostgreSQL harus memiliki semantik transaksi yang diuji.

Koreksi data sekarang tidak boleh menimpa snapshot lama. Strategi proyeksi keadaan terkini, provenance koreksi, batas keunikan identitas bidang, dan kebijakan idempotensi impor perlu diputuskan sebelum skema produksi dibangun.

### D02: akun dan identitas operasional

Keputusan yang sudah ada adalah **satu akun bersama**, dengan sesi tiap perangkat dan tanpa registrasi publik. PIC/nama pelaksana merupakan data operasional yang dipilih pengguna; nama itu tidak boleh dianggap sebagai identitas individu yang telah diautentikasi secara terpisah. Catatan perubahan perlu menghubungkan sesi nonrahasia, nama yang dideklarasikan, waktu, dan alasan.

Autentikasi server dan proteksi sesi belum tersedia. D02 harus selesai sebelum data aktual dihubungkan. Dokumen ini tidak mengubah keputusan akun bersama menjadi model multiakun atau role baru.

### Keputusan domain yang tetap terbuka

Kebijakan lanjut tanpa BT terverifikasi, SLA hari kerja versus 48 jam kalender, target wilayah/KW, dan penanganan tanggal historis yang tidak diketahui belum boleh diubah menjadi aturan baru tanpa keputusan pemilik proses. Demo mempertahankan asumsi yang didokumentasikan; data impor tanpa tanggal terverifikasi tidak boleh digunakan untuk mengarang tren histori. Rujukan utama tetap [WORKFLOW.md](WORKFLOW.md) dan [DASHBOARD.md](DASHBOARD.md).

## 7. Stack yang tersedia dan kesenjangan target

| Teknologi yang diminta | Kondisi aktual                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| React + Vite           | Tersedia; entry dan komponen menggunakan JSX                                              |
| TypeScript             | Belum tersedia; belum ada konfigurasi/compiler/typecheck                                  |
| Express.js             | Tersedia; satu endpoint baca                                                              |
| PostgreSQL             | Driver `pg`, SQL, dan Compose tersedia; demo/tes menggunakan PGlite                       |
| Tailwind CSS           | Tersedia melalui plugin Vite                                                              |
| shadcn/ui              | Belum ada setup/generasi komponen resmi; komponen tabs memakai Radix dengan styling lokal |
| TanStack Query         | Tersedia untuk pengambilan/refetch data                                                   |
| TanStack Table         | Belum tersedia; tabel manual                                                              |
| Recharts               | Belum tersedia; grafik HTML/CSS manual                                                    |
| Lucide React           | Tersedia untuk ikon                                                                       |
| Zod                    | Belum tersedia; validasi periode manual                                                   |

Migrasi stack harus bertahap dan menjaga definisi angka, cutoff WIB, serta perilaku demo. Pemasangan dependensi saja tidak menyelesaikan integrasi kontrak, komponen, atau pengujian. ADR berikutnya perlu mencatat keputusan yang mengubah arsitektur; dokumen ini adalah audit dan arah pengembangan.

## 8. Menjalankan dan membangun aplikasi

README meminta Node.js 24. Dari direktori `landflow/`:

| Perintah                    | Perilaku                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm ci`                    | Memasang dependensi dari lockfile                                                                                  |
| `npm run dev`               | Menjalankan API dan Vite bersama melalui concurrently                                                              |
| `npm run api`               | Menjalankan Node/Express, membaca `.env` bila tersedia                                                             |
| `npm run web`               | Menjalankan Vite development server                                                                                |
| `npm run build`             | Menghasilkan aset frontend Vite di `apps/web/dist`; tidak membangun paket backend atau menyiapkan layanan produksi |
| `npm run verify`            | Pemeriksaan struktur, tes Node, lalu build frontend                                                                |
| `npm run db:init -- --demo` | Inisialisasi skema dan seed pada URL database yang disediakan; khusus database demo                                |

API mengikat `127.0.0.1:4100`, sedangkan Vite menggunakan `127.0.0.1:5173`. Proxy `/api` dalam [`vite.config.js`](../apps/web/vite.config.js) berada pada konfigurasi **server pengembangan**. Proxy ini tidak ikut menjadi layanan pada hasil build statis. Express saat ini tidak menyajikan direktori hasil build. Tata cara melayani aset, routing `/api`, konfigurasi lingkungan, penghentian koneksi database, observabilitas, backup, dan pemulihan produksi masih harus dirancang dan diuji; tidak ada deployment yang dilakukan pada audit ini.

Instalasi dan pemeriksaan dependensi berhasil. Verifikasi ulang dengan izin eksekusi yang diperlukan lulus 7/7 tes dan build Vite 7.3.8; percobaan awal terhalang izin port Supertest. Peringatan bundler `use client` tidak menggagalkan build. Rincian dan batas bukti tersedia di [PROJECT_STATUS.md](PROJECT_STATUS.md). Hasil ini tidak membuktikan kompatibilitas PostgreSQL server, perilaku browser, atau kesiapan operasional produksi.
