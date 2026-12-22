# Pembaruan implementasi SIMANTA — 22 Desember 2026

Prioritas berikut: (1) D01 agregasi, filter, pagination dan ekspor server dengan kesetaraan ID/KPI dan uji PostgreSQL asli; (2) sesi persisten, HTTPS, pengelolaan rahasia dan backup/restore sebelum data operasional; (3) mutasi bidang/master dan impor tervalidasi dengan transaksi serta histori; (4) target dan laporan tambahan setelah definisi bisnis disepakati. Enam menu dan login lokal sudah tersedia. Hindari penambahan library tabel/grafik/validasi sebelum kebutuhan konkretnya terbukti.

Catatan audit sebelumnya dipertahankan di bawah sebagai baseline historis; pernyataan yang berbeda mengikuti pembaruan ini.

---

# Rencana pengembangan SIMANTA

Tanggal baseline audit: 21 Desember 2026. Dokumen ini merencanakan implementasi setelah audit; fitur, migrasi, konfigurasi CI, dan dependensi yang direkomendasikan di sini **belum diubah** oleh tugas audit.

Milestone implementasi berikutnya tetap **D01: agregasi server, filter bersama, dan pagination**, sesuai [rencana aktif](plans/active.md). D01 dimulai dengan penguatan toolchain dan bukti regresi D00, lalu kontrak/API, lalu integrasi UI. Autentikasi D02 wajib selesai sebelum data nyata digunakan. Model data, runner migrasi, transaksi, dan jejak perubahan harus tersedia sebelum impor atau mutasi terkait diaktifkan.

Status aktual dan hasil pemeriksaan ada di [PROJECT_STATUS](PROJECT_STATUS.md), rancangan aktual/target di [ARCHITECTURE](ARCHITECTURE.md), serta temuan dan risikonya di [TECHNICAL_DEBT](TECHNICAL_DEBT.md). Definisi KPI dan cutoff WIB tetap mengikuti [DASHBOARD](DASHBOARD.md); aturan alur dan Excel mengikuti [WORKFLOW](WORKFLOW.md).

## Prioritas dan urutan dependensi

Prioritas menyatakan urutan keputusan dan pekerjaan, bukan janji tanggal atau estimasi kapasitas. Peran pemilik di bawah adalah tanggung jawab yang perlu dialokasikan, bukan nama orang yang telah menyetujui pekerjaan.

| Urutan                 | Milestone                                             | Status saat audit                                                                                         | Dependensi utama                                                 | Pemilik peran                                           |
| ---------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| Baseline               | D00 — prototipe baca-saja                             | Kode tersedia; verify lokal berhasil pada pengulangan, bukti browser dan PostgreSQL server belum tersedia | Data sintetis dan definisi KPI yang sudah ada                    | Tech Lead, QA, Frontend Engineer                        |
| P1                     | D01 — kontrak kanonik, agregasi dan pagination server | Belum diimplementasikan                                                                                   | Baseline D00; perbaikan jalur CI/toolchain dan regresi prioritas | Tech Lead, Backend Engineer, Frontend Engineer, QA      |
| P1, sebelum data nyata | D02 — autentikasi dan sesi perangkat                  | Placeholder                                                                                               | Fondasi kontrak, migrasi terurut, dan pengujian integrasi        | Backend Engineer, Platform Engineer, QA                 |
| P1                     | D03 — model bidang/master dan impor XLSX              | Placeholder                                                                                               | D02; model dan transaksi sebelum ingest; keputusan sumber data   | Backend Engineer, Data Engineer, QA, pemilik proses     |
| P1                     | D04 — workflow, dokumen, QC, lapangan, arsip, KKP     | Placeholder                                                                                               | D03; aturan transisi dan bukti domain disepakati                 | Backend Engineer, Frontend Engineer, QA, pemilik proses |
| P2                     | D05 — dashboard operasional dan laporan lengkap       | Placeholder di luar dashboard demo                                                                        | D01–D04, data historis yang dapat dipercaya, definisi target     | Frontend Engineer, Backend Engineer, QA, pemilik proses |
| Gate rilis             | D06 — penerimaan dan kesiapan operasi                 | Belum dibuktikan                                                                                          | Semua gate data, akses, kualitas, dan pemulihan                  | QA Lead, Platform Engineer, Tech Lead, pemilik proses   |

D06 mengonsolidasikan bukti operasi; pengujian PostgreSQL asli, E2E, dan kinerja dasar sudah dimulai pada D01. Perbaikan regresi yang menghalangi kebenaran angka atau penggunaan dashboard diprioritaskan sebelum perluasan domain.

## D00 — baseline yang dipertahankan

**Dependensi dan hasil:** gunakan demo sintetis yang ada sebagai pembanding perilaku. Pertahankan pemilihan periode, snapshot akhir periode, status eksklusif, drilldown, filter, pagination tampilan, dan ekspor CSV seluruh subset. D00 bukan pekerjaan membangun ulang dashboard.

**Kriteria selesai dan bukti yang masih perlu dilengkapi:** jalankan skenario [QA](QA.md) pada lebar 390 dan 1440 px; buktikan harian/bulanan/tahunan, data kosong, perubahan kecamatan, ekspor lintas halaman, serta kegagalan API. Rekam tanggal, versi lingkungan, hasil aktual, dan keterbatasan. Hasil verify audit di bawah adalah bukti baru untuk kode saat ini; jangan menandai D00 historis selesai hanya berdasarkan adanya tabel roadmap. Folder [rencana selesai](plans/completed/README.md) belum berisi rekam penyelesaian D00.

**Pemilik:** QA memelihara bukti, Frontend Engineer menangani regresi interaksi, Backend Engineer menangani rekonsiliasi angka, dan Tech Lead menyetujui baseline.

**Pemulihan:** bila perbaikan regresi diperlukan pada tugas berikutnya, gunakan patch kecil dengan tes terarah dan kembalikan patch tersebut jika kesetaraan gagal. Jangan mengganti seed, melemahkan tes, atau mengubah definisi KPI untuk memperoleh hasil lulus.

## D01 — milestone implementasi berikutnya

**Dependensi:** baseline D00, daftar temuan prioritas di TECHNICAL_DEBT, dan definisi metrik/filter yang ada. Kerjakan bertahap agar perubahan toolchain, kontrak data, dan tampilan dapat ditinjau terpisah.

1. **D01-A: fondasi dan guard.** Putuskan root repositori: Git saat audit berakar di `SIMANTA`, sedangkan paket dan workflow berada di `landflow`. Sesuaikan lokasi workflow, direktori kerja, dan cache setelah keputusan tersebut; buktikan job menjalankan paket yang benar. Selaraskan pin Node 24/npm, deklarasi engine, dan kebijakan skrip instalasi. Tambahkan TypeScript dan Zod pada kontrak bersama serta kode baru, migrasikan jalur dashboard/API secara bertahap tanpa mengubah arti field. Tambahkan typecheck dan pemeriksaan impor yang mencakup `.ts/.tsx`; pastikan penemuan tes mencakup `tests/integration` dan E2E melalui perintah yang jelas. Perubahan fondasi memiliki bukti terpisah dari perubahan domain.
2. **D01-B: kontrak dan backend.** Definisikan satu objek filter tervalidasi untuk dashboard, daftar bidang, dan ekspor, termasuk mode/tanggal, wilayah, KW awal, tim/PIC akhir periode, tahap, pencarian, metric/bucket, pagination, sorting, dan `asOf`. Tentukan representasi cutoff dan kompatibilitas response dalam ADR/kontrak. Implementasikan agregasi serta pagination server melalui route/controller/service/repository; pertahankan `/api/dashboard` selama uji kesetaraan. Ekspor harus membaca seluruh subset dari filter yang sama, bukan halaman UI saja.
3. **D01-C: integrasi dan standar UI.** Gunakan TanStack Query dengan query key yang mencakup filter kanonik. Adopsi TanStack Table untuk tabel/pagination, Recharts untuk grafik periode, serta komponen shadcn/ui pada kontrol dashboard yang disentuh. Pertahankan akses keyboard, fokus, data kosong/loading/error, dan kontrak klik ke subset yang sama. Selesaikan adopsi ketiga standar ini pada jalur dashboard D01; perluasan konsistensi ke halaman domain dilakukan bersama D02–D05. Jangan menunda seluruh stack wajib hingga D05.

**Hasil:** kartu, grafik, tabel dan ekspor mengambil data yang konsisten dari server; frontend tidak perlu mengunduh semua bidang hanya untuk menghitung agregasi. Jalur dashboard memakai kontrak TypeScript/Zod serta library UI wajib dengan bukti kesetaraan, sementara demo tetap dapat dijalankan.

**Kriteria selesai:**

- ID subset KPI/drilldown, seluruh halaman tabel, dan ekspor identik untuk setiap fixture filter yang diuji, termasuk halaman kedua dan hasil kosong. Identitas bidang serta nol di depan nomor hak/SU/NIB tetap terjaga.
- Snapshot memakai akhir eksklusif WIB; tren tidak menggandakan penyelesaian berulang. Atribusi tim/PIC akhir periode tetap dibedakan dari produktivitas pelaksana saat event.
- Pergantian filter/periode membersihkan rincian dan mengembalikan halaman ke awal. Refetch tidak meninggalkan pilihan yang bertentangan dengan filter/data terbaru.
- Input tidak sah menghasilkan error yang konsisten; kegagalan API tidak menjadi angka nol atau angka buatan. Query dan ekspor memakai batas laporan yang sama.
- Typecheck, guard arsitektur, unit/API test, pengujian PostgreSQL server, build, dan E2E minimum lulus. E2E mencakup filter, drilldown, halaman kedua, dan ekspor. Pemeriksaan 390/1440 px serta keyboard memiliki bukti aktual.
- Catat baseline latensi dan ukuran respons dengan volume data serta versi DB; jangan menyatakan target p95 produksi tercapai tanpa pengukuran sesuai [QA](QA.md).

**Bukti dan pemilik:** Backend Engineer menyertakan schema request/response/error, query dan pengujian parity PostgreSQL; Frontend Engineer menyertakan perubahan interaksi dan hasil E2E; QA mencatat matriks filter dan bukti viewport; Platform Engineer membuktikan CI pada root yang dipilih; Tech Lead meninjau ADR dan kesetaraan KPI.

**Pemulihan:** pertahankan endpoint demo dan jalur pemanggilan yang dapat dikembalikan sampai parity diterima. Jika jalur v1 gagal, kembalikan pemanggilan UI ke endpoint demo melalui perubahan konfigurasi/patch yang terdokumentasi. Migrasi baru harus aditif dan memiliki strategi pemulihan; jangan mengedit `001.sql` yang telah dipakai atau menghapus data. Jangan menghapus jalur lama sebelum seluruh konsumen terverifikasi.

## D02 — autentikasi akun bersama dan sesi perangkat

**Dependensi:** kontrak tervalidasi D01 dan runner migrasi dengan urutan serta pencatatan versi. Siapkan model sesi dan pencatatan perubahan sebelum mutasi autentikasi diaktifkan. Pertahankan keputusan satu akun bersama, tanpa registrasi publik; nama PIC/pelaksana adalah deklarasi operasional, bukan identitas autentikasi individual.

**Hasil dan kriteria selesai:** server menolak akses yang mensyaratkan sesi ketika sesi tidak valid; dua perangkat memiliki sesi independen; lifecycle login/logout/kedaluwarsa dapat diuji; pengaturan sesi dan konfigurasi lingkungan terdokumentasi. Mutasi mencatat sesi nonrahasia serta pelaksana yang dipilih sesuai kebutuhan, tanpa menyimpan kredensial dalam log. Skenario normal, sesi kedaluwarsa, dan error memiliki tes integrasi PostgreSQL dan E2E. D02 menjadi gate wajib sebelum menghubungkan data nyata; gate ini belum cukup untuk menyatakan sistem siap produksi.

**Bukti dan pemilik:** Backend Engineer bertanggung jawab atas lifecycle sesi dan kontrak error, Platform Engineer atas konfigurasi lingkungan, QA atas dua sesi independen dan akses tanpa sesi, Tech Lead atas kesesuaian dengan keputusan akun bersama. Simpan hasil tes dan ADR lifecycle sesi.

**Pemulihan:** nonaktifkan akses ke lingkungan data nyata jika gate sesi gagal. Pemulihan tidak boleh membuka endpoint data nyata tanpa autentikasi. Kembalikan aplikasi ke demo sintetis terisolasi atau versi sesi terakhir yang terverifikasi; dokumentasikan dampak invalidasi sesi.

## D03 — model domain, master data, dan impor XLSX

**Dependensi:** D02, definisi sumber data dan duplikasi, serta persetujuan aturan KW belum diketahui dan tanggal historis. Kerjakan model, runner, constraints, dan transaksi lebih dulu; aktifkan ingest hanya sesudah semuanya diuji.

**Hasil:** pisahkan identitas bidang, wilayah, tim/PIC, dokumen, histori operasional, dan batch impor sesuai kebutuhan domain. Tetapkan ID internal stabil, waktu efektif/waktu pencatatan, urutan deterministik, versi untuk concurrency, serta jejak asal/koreksi. Buat pratinjau impor 19 kolom dengan validasi dan laporan kesalahan sebelum penyimpanan.

**Kriteria selesai:**

- Migrasi terurut tercatat dan diuji pada PostgreSQL kosong serta database dengan fixture lama. Seed demo tidak menjadi jalur ingest data nyata.
- Header dua tingkat, alias `SUDAN ENTRI`, nilai kosong/bertentangan, nomor berawalan nol, KW belum diketahui, dan duplikat memiliki fixture sintetis serta hasil yang jelas.
- Pratinjau tidak memutasi data. Penyimpanan batch menggunakan transaksi dengan kebijakan kegagalan parsial/idempotensi yang diputuskan dan diuji; tidak menimpa bidang diam-diam.
- Data tanpa tanggal terverifikasi dilaporkan sebagai saldo awal bertanggal tidak diketahui, bukan tren historis rekaan. Hubungan ID antara tampilan ringkas, 19 kolom, laporan, dan histori terjaga.
- Jalur baru memakai TypeScript/Zod, shadcn/ui, dan TanStack Table sesuai fungsi; validasi backend tetap menjadi sumber keputusan.

**Bukti dan pemilik:** Data Engineer dan pemilik proses menyepakati mapping/duplikasi, Backend Engineer menyertakan ERD/data dictionary/migrasi/transaksi, Frontend Engineer menyediakan pratinjau, QA menyimpan fixture sintetis serta tes migrasi dan E2E impor.

**Pemulihan:** hentikan ingest, tandai batch bermasalah dan pertahankan jejak asal. Gunakan prosedur koreksi atau pemulihan batch yang diuji; jangan menghapus histori atau menjalankan seed untuk membersihkan data. Forward repair atau restore harus mengikuti runbook dan persetujuan operasional yang berlaku saat implementasi.

## D04 — workflow, dokumen, QC, lapangan, arsip, dan KKP

**Dependensi:** D03, matriks transisi, kebijakan BT belum terverifikasi, SLA kalender/hari kerja, syarat QC, dan definisi selesai/peningkatan KW. Mutasi hanya tersedia setelah service transaksi, `expectedVersion`, audit, dan constraints yang mendukung transisi telah diuji.

**Hasil dan kriteria selesai:** pencarian BT/SU/GS, pembagian arsip dan PIC, scan/digitasi/plotting, QC/revisi, pekerjaan lapangan, pencatatan KKP manual, serta pengembalian fisik memiliki transisi eksplisit dan alasan. Dua siklus QC tetap tersimpan; dua perubahan bersamaan menghasilkan satu keberhasilan dan satu respons konflik `409` sesuai kontrak; keterlambatan tidak menutup pekerjaan otomatis; penutupan belum tuntas terpisah dari selesai. Peningkatan kualitas terverifikasi dibedakan dari penyelesaian administratif. Tampilan baru mengikuti komponen standar dan semua transisi penting diuji terhadap PostgreSQL serta E2E.

**Bukti dan pemilik:** pemilik proses menyetujui matriks transisi, Backend Engineer menyertakan tes concurrency/transaksi dan histori, Frontend Engineer menyertakan alur kerja serta penanganan konflik, QA menguji dua siklus QC dan pengembalian dokumen. Catat ADR aturan domain yang berubah.

**Pemulihan:** nonaktifkan mutasi terkait bila invariant gagal, pertahankan pembacaan dan histori yang valid, lalu lakukan koreksi tercatat. Jangan menulis ulang snapshot lama atau menandai pekerjaan selesai untuk melewati konflik.

## D05 — dashboard operasional dan laporan lengkap

**Dependensi:** kontrak D01, histori domain D03–D04, serta definisi target dan indikator yang disepakati. Library wajib sudah dipakai pada jalur dashboard D01; D05 meluaskan dan menyelaraskan penggunaannya pada laporan operasional.

**Hasil dan kriteria selesai:** perbandingan periode setara, target bulanan/tahunan per wilayah/KW, antrean QC/revisi, durasi median, pencarian melewati SLA, dokumen belum kembali, perubahan KW terverifikasi, serta ekspor XLSX 19 kolom menggunakan filter dan ID kanonik. Periode berjalan memakai cutoff server dan penanda belum lengkap; titik masa depan tidak dianggap nol aktivitas final. Target belum diberikan tampil “Belum ditetapkan”; agregasi progres keseluruhan tidak memakai rata-rata persentase kelurahan. Setiap metrik memiliki definisi, sumber, denominator, fixture dan rekonsiliasi ke daftar/ekspor. Grafik Recharts dan kontrol shadcn/ui tetap dapat dipakai dengan keyboard dan pada viewport QA.

**Bukti dan pemilik:** pemilik proses menyetujui KPI/target, Backend Engineer membuktikan rekonsiliasi laporan, Frontend Engineer membuktikan interaksi serta aksesibilitas, QA menyertakan matriks periode/target/kosong dan validasi file ekspor.

**Pemulihan:** nonaktifkan metrik/laporan baru yang belum tervalidasi dan kembali ke subset laporan terakhir yang terverifikasi. Pertahankan data sumber, definisi versi laporan, dan jalur ekspor yang masih valid; jangan mengubah angka historis tanpa koreksi tercatat.

## D06 — penerimaan dan kesiapan operasi

**Dependensi:** kriteria D01–D05 terpenuhi, bukti lintas milestone tersedia, dan runbook operasional telah diuji di lingkungan terpisah. Tahap ini merupakan gate keputusan rilis, bukan izin deploy pada tugas audit.

**Hasil dan kriteria selesai:** ukur target p95 daftar/dashboard di bawah dua detik pada 10.000 bidang dan 10 sesi sebagaimana QA; catat hardware, dataset, versi DB, skenario, serta hasil aktual. Buktikan backup/restore dan rekonsiliasi sesudah pemulihan; sepakati RPO/RTO dengan pemilik operasi lalu uji terhadap target tersebut. Lengkapi penerimaan proses, konfigurasi sesi, observabilitas, prosedur insiden, rollback aplikasi/migrasi, dan penanggung jawab operasi. Jalankan suite PostgreSQL/E2E yang dibangun sejak D01 serta pemeriksaan regresi akhir. Status siap operasi hanya diberikan jika seluruh gate memiliki bukti dan pemilik proses menerima hasilnya.

**Bukti dan pemilik:** QA Lead menyatukan laporan penerimaan, Platform Engineer menyediakan bukti backup/restore dan observabilitas, Tech Lead menilai kompatibilitas perubahan/rollback, pemilik proses menyetujui penggunaan operasional. Keputusan deploy menjadi tugas tersendiri yang berwenang.

**Pemulihan:** tahan rilis jika gate gagal; bila runbook kelak digunakan untuk insiden, ikuti versi aplikasi/skema kompatibel dan prosedur pemulihan yang telah diuji. Jangan melakukan restore destruktif tanpa mengetahui batas kehilangan data dan otorisasi operasional.

## Backlog dokumentasi harness yang mengikat milestone

| Prioritas / paling lambat         | Artefak yang perlu dibuat atau dilengkapi                    | Bukti yang diwajibkan                                                                                                                                   | Pemilik peran                       |
| --------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Sekarang, audit                   | Status, arsitektur aktual/target, rencana ini, debt register | Empat dokumen membedakan kode tersedia, fitur rencana, hasil aktual, dan batas verifikasi                                                               | Tech Lead                           |
| D01-A                             | Ledger eksekusi dan matriks kebutuhan → kode → tes           | Command/exit code/versi/tanggal; daftar filter/KPI dan tes pemiliknya; bukti manual ditandai terpisah                                                   | QA, Tech Lead                       |
| D01-A                             | ADR root Git/CI dan kebijakan toolchain                      | Lokasi workflow/cache benar, pin Node/npm, kebijakan install script, gate typecheck/lint/import dan discovery tes                                       | Platform Engineer, Tech Lead        |
| D01-B                             | Kontrak API/filter/report serta ADR `asOf`                   | Schema request/response/error, pagination/sort, cutoff WIB, aturan kompatibilitas demo/v1, definisi ID parity                                           | Backend Engineer                    |
| D01 dan diperbarui tiap milestone | Rencana tugas serta rekam penyelesaian                       | Gunakan [template](plans/template.md); rekam hasil aktual, file terdampak, keputusan, rollback dan sisa uji di `plans/completed`                        | Pelaksana tugas, QA                 |
| Sebelum model/mutasi terkait      | Register keputusan domain dan ADR                            | Pemilik serta jawaban untuk pengecualian BT, SLA hari kerja/kalender, selesai administratif vs KW terverifikasi, tanggal saldo awal dan koreksi histori | Pemilik proses, Tech Lead           |
| D02, diperluas D03                | ERD/data dictionary dan runbook migrasi                      | ID, tipe/nullability/constraints, waktu efektif/rekam, version ledger, kompatibilitas, uji DB kosong/berisi, batas seed                                 | Backend Engineer, Data Engineer     |
| D02 sebelum data nyata            | Kontrak sesi, konfigurasi dan aturan audit                   | Lifecycle sesi perangkat, deklarasi pelaksana, konfigurasi rahasia, event/log yang dicatat, bukti akses sesuai sesi                                     | Backend Engineer, Platform Engineer |
| D03                               | Spesifikasi impor dan fixture sintetis                       | Mapping 19 kolom, aturan kosong/duplikat/alias, preview/commit, idempotensi dan pemulihan batch                                                         | Data Engineer, QA                   |
| D04                               | Matriks transisi dan invariant                               | Prasyarat, hasil, alasan, versi, audit, konflik, dua siklus QC, bukti pengembalian arsip                                                                | Pemilik proses, Backend Engineer    |
| Mulai D01; lengkap D06            | Runbook observabilitas, backup/restore dan performa          | Baseline bertanggal, volume dan versi; langkah pemulihan teruji; RPO/RTO yang disepakati; pemilik insiden                                               | Platform Engineer, QA               |

Dokumentasi di dalam `landflow` menjadi rujukan implementasi. `../Panduan_SIMANTA.md` yang berada di luar root paket menyalin beberapa dokumen awal; tetapkan cara sinkronisasinya pada pekerjaan dokumentasi berikutnya agar tidak menjadi sumber aturan yang berbeda. Tugas audit ini tidak mengubah panduan tersebut atau rencana aktif lama.

## Catatan tugas audit dan bukti aktual

Bagian ini menggunakan butir [template rencana](plans/template.md) tanpa menambah berkas rencana kelima.

**Tujuan terukur:** menghasilkan empat dokumen audit dalam Bahasa Indonesia yang memetakan fitur/stack aktual, gap arsitektur/database/dashboard, hasil pemeriksaan nyata, debt terprioritas, dan milestone berikutnya. Audit selesai sebagai pekerjaan dokumentasi; seluruh milestone implementasi di atas tetap belum dikerjakan oleh audit.

**Kondisi awal:** paket SIMANTA berada di subfolder `landflow` pada workspace/Git `SIMANTA`; kode berupa prototipe baca-saja dengan data sintetis, banyak domain masih placeholder. Belum ada keempat dokumen status/arsitektur/rencana/debt yang diminta. Perubahan awal pengguna termasuk folder `landflow` yang belum dilacak Git dipertahankan. Tidak ada kebutuhan membuat tes aplikasi baru karena scope hanya audit dan dokumentasi.

**Berkas yang berubah:** hanya [PROJECT_STATUS.md](PROJECT_STATUS.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md), dan [TECHNICAL_DEBT.md](TECHNICAL_DEBT.md). Tidak ada perubahan kontrak API, source aplikasi, migrasi, seed, dependensi atau lockfile yang dimaksudkan oleh audit. Instalasi dan build menghasilkan artefak lokal sebagai bagian verifikasi.

**Batas tugas:** membaca instruksi, dokumentasi, source, tests, migrasi dan konfigurasi; menilai kesesuaian stack; menjalankan `npm ci` dan `npm run verify`; menuliskan temuan/rekomendasi. Tidak menambah fitur, menghapus file yang ada, melakukan deploy, menghubungkan data kantor, atau menjalankan perubahan skema/data operasional.

**Keputusan yang masih terbuka:** root repo/penempatan CI; strategi migrasi stack bertahap; aturan BT, SLA, bukti kualitas KW, koreksi histori, dan tanggal data impor; model operasi sesi dan target pemulihan. Rencana ini menugaskan keputusan tersebut kepada milestone/peran yang sesuai, tidak menganggapnya telah disetujui.

**Urutan pekerjaan audit:** inventaris dan pembacaan repositori; penilaian terpisah untuk API/database, frontend/dashboard, serta harness/dependensi; instalasi/verifikasi aktual; konsolidasi temuan dan penulisan empat dokumen. Risiko perubahan aplikasi/migrasi tidak ditambahkan oleh audit karena implementasinya ditunda.

| Pemeriksaan aktual dari direktori `landflow`                       | Hasil                                                                    | Arti dan batas                                                                                                                                                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                                           | Exit 0; 231 paket ditambahkan, 238 diaudit, 0 vulnerability dilaporkan   | Hasil snapshot instalasi, bukan jaminan tanpa kerentanan. Skrip instalasi `esbuild`/`fsevents` belum tercakup dalam konfigurasi `allowScripts`; kebijakan skrip perlu dicatat dalam toolchain |
| Pemeriksaan dependensi langsung `npm ls --depth=0`                 | Exit 0                                                                   | Dependensi langsung terpasang sesuai lockfile; bukan bukti semua interaksi runtime atau seluruh stack wajib sudah tersedia                                                                    |
| `npm run verify`, percobaan pertama                                | Exit 1; 1 tes lulus, 6 gagal; `EPERM` saat bind `127.0.0.1`              | Pembatasan sandbox menghalangi listener tes; build belum menjadi bukti pada percobaan ini                                                                                                     |
| `npm run verify`, pengulangan dengan izin eksekusi yang diperlukan | Exit 0; guard struktur lulus, 7 tes lulus, build Vite selesai 1,24 detik | Build mencatat warning directive `use client`; warning tidak menggagalkan build. Tidak ada tes yang dilemahkan untuk memperoleh hasil lulus                                                   |
| Browser 390 dan 1440 px                                            | Tidak diuji                                                              | Penilaian dashboard berbasis source tidak menggantikan bukti interaksi/responsivitas                                                                                                          |
| PostgreSQL server                                                  | Tidak diuji                                                              | Suite yang lulus memakai PGlite; kompatibilitas driver/server, migrasi produksi dan performa belum terbukti                                                                                   |

Informasi lingkungan, temuan rinci dan keterbatasan tambahan dirangkum di PROJECT_STATUS. E2E, beban 10.000 bidang/10 sesi, backup/restore, dan penerimaan operasional bukan hasil yang diperoleh dari `verify` tersebut.

**Pemulihan audit dan pekerjaan tersisa:** jika isi audit perlu dikoreksi, gunakan patch terarah pada empat dokumen berdasarkan kondisi sebelum audit; jangan memakai reset menyeluruh terhadap perubahan pengguna. Tidak diperlukan rollback aplikasi atau database. Pekerjaan berikutnya adalah melengkapi bukti baseline yang belum tersedia dan mengeksekusi D01 sesuai prasyarat serta acceptance di atas dalam tugas implementasi tersendiri.
