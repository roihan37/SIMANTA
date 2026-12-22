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

D00 tersedia. Implementasi SIMANTA menambahkan enam menu, frontend TypeScript dan login akun bersama lokal; lihat simanta.md. D02 baru mencakup sesi lokal, belum kesiapan produksi atau administrasi PIC. D01 merupakan tugas berikutnya. Pertahankan API demo sampai uji kesetaraan berhasil. Rollback D01 dengan kembali ke endpoint demo dan menonaktifkan pemanggilan v1. Jangan menghapus data. Selesaikan D02 sebelum menyambungkan data aktual.
