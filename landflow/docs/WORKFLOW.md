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
