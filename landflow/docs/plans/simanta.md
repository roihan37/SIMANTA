# Penyederhanaan SIMANTA

Tujuan: enam menu dari satu laporan/filter, branding SIMANTA, UI TypeScript, akses akun bersama, tanpa mengubah histori dan definisi KPI. Baseline: satu layar JSX, tanpa autentikasi; empat dokumen audit sudah berubah sebelum tugas ini dan dipertahankan.

Batas: tidak mengubah SQL, migrasi, volume database, atau menambah mutasi domain. Folder placeholder dihapus setelah pemeriksaan referensi; rencana fitur tetap di docs. Nama database lama dipertahankan agar tidak memutus data.

Verifikasi: typecheck, tes integrasi periode dan sesi, build, QA responsif. Pemulihan: kembalikan perubahan aplikasi dan lockfile dari commit sebelumnya; tidak ada migrasi data yang perlu dibatalkan. Jangan mengembalikan dokumen audit pengguna secara massal.
