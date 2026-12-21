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
