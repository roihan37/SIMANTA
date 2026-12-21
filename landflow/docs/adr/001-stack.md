# ADR 001 | Aplikasi terpisah dalam satu repositori

React dan Vite melayani browser. Express menyediakan HTTP dan validasi. PostgreSQL menyimpan histori. Gunakan pg dan SQL berparameter agar pemilihan snapshot dapat ditinjau langsung. Kontrak bersama menghindari definisi periode berbeda. Demo PGlite memudahkan pengujian lokal. Uji terhadap PostgreSQL server tetap diperlukan. Polling sederhana setiap 30 detik memadai untuk demo. Ukur latensi dan beban sebelum menambah layanan lain.
