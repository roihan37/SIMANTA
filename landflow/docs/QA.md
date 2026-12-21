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
