Audit seluruh file dalam workspace ini terlebih dahulu, lalu kerjakan perbaikan dalam 4 batch terpisah. Wajib jalankan `git status` dan lakukan `git commit` dengan pesan Conventional Commits setelah setiap batch selesai sebelum lanjut ke batch berikutnya:

1. **Batch 1 — Migrasi Bootstrap Lokal (Tanpa CDN):**
   - Unduh/pasang aset Bootstrap 5 (CSS & JS bundle) serta ikon (Bootstrap Icons jika dipakai) ke folder lokal proyek (misalnya `assets/vendor/bootstrap/` atau via npm jika proyek memakai bundler).
   - Ganti semua tag `<link>` dan `<script>` CDN Bootstrap di seluruh file HTML/template menjadi path relatif lokal yang valid.
   - Pastikan tidak ada lagi referensi CDN eksternal yang tersisa dan seluruh komponen interaktif (navbar toggler, modal, dropdown, toast/alert) berfungsi offline.
   - Commit: `feat(assets): migrate Bootstrap from CDN to local vendor files`
   (batch clear)

2. **Batch 2 — Perbaikan Alur Aplikasi & Logika:**
   - Petakan seluruh alur navigasi antar-halaman, form input, validasi, state (misalnya `localStorage`/session), dan penanganan error/empty state.
   - Perbaiki tautan rusak, alur pengguna yang terputus, validasi form yang terlewat, dan bug interaksi JavaScript.
   - Commit: `fix(flow): streamline user navigation, form validation, and state handling`
   (batch clear)

3. **Batch 3 — Penyempurnaan UI & Responsivitas:**
   - Rapikan hierarki visual, konsistensi spacing/padding, kontras warna, tipografi, dan tata letak kartu/tabel menggunakan utility class Bootstrap 5.
   - Pastikan tampilan responsif rapi di layar mobile (360px), tablet, dan desktop tanpa horizontal overflow.
   - Commit: `style(ui): refine visual hierarchy, component consistency, and mobile responsiveness`
   (batch clear)

4. **Batch 4 — Verifikasi Akhir & Pembersihan:**
   - Hapus file/kode mati yang tidak terpakai, pastikan tidak ada error di console browser, dan perbarui `README.md` jika perlu.
   - Commit: `chore: clean up unused code and verify local offline build`
   (batch clear)