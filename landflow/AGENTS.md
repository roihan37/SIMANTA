# Pedoman Codex untuk SIMANTA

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

## Prinsip kesederhanaan

SIMANTA adalah Sistem Monitoring Data Pertanahan. Enam menu: Dashboard, Data Bidang, Monitoring, Laporan, Master Data, Pengaturan. Satu akun bersama mengakses seluruh fungsi; PIC bukan role login. Jangan membuat folder placeholder atau abstraksi sebelum diperlukan. Gunakan ulang query dan filter; pertahankan histori, cutoff WIB, dan ekspor seluruh subset. Typecheck termasuk dalam verify.

Jalankan perintah dari direktori package.json (`landflow`). Kredensial bersama hanya dari lingkungan; wajib untuk DATABASE_URL. Jangan menganggap sesi memori siap produksi. Penghapusan hanya untuk kode/dependency yang terbukti tidak dipakai; jangan mengganti nama database/volume demi branding.
