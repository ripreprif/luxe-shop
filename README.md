# Luxe Shop

Aplikasi web e-commerce statis berbasis **HTML5**, **Bootstrap 5 (lokal tanpa CDN)**, dan **Vanilla JavaScript** yang dapat dijalankan sepenuhnya secara **offline**.

## Fitur Utama

- **Beranda & Katalog (`index.html`, `beranda.js`)**: Filter berdasarkan kategori (`?kategori=...`), pencarian kata kunci (`?q=...`) dengan validasi input minimal 2 karakter, bagian Flash Sale, katalog lengkap, serta pencarian populer.
- **Detail Produk (`produk.html`, `produk.js`)**: Informasi harga, diskon, stok, rating, pemilih jumlah sesuai batas stok, tab deskripsi & tabel spesifikasi responsif, pratinjau video ramah-offline, serta aksi *Tambah ke keranjang* dan *Beli sekarang*.
- **Keranjang Belanja (`keranjang.html`, `halaman-keranjang.js`, `keranjang.js`)**: Penyimpanan keranjang persisten di `localStorage`, pilih sebagian atau semua barang, ubah jumlah (`1` hingga batas stok), hapus item, dan rekomendasi produk yang tersinkron langsung.
- **Alamat, Navigasi & Notifikasi (`navigasi.js`)**: Modal pengubahan alamat pengiriman dengan validasi nama, nomor telepon (`8–15` digit), dan alamat lengkap, serta riwayat notifikasi pesanan di navbar.
- **Checkout (`checkout.html`, `checkout.js`)**: Ringkasan barang terpilih atau pembelian langsung, pilihan kurir pengiriman (Reguler/Express), metode pembayaran, catatan penjual, dan modal konfirmasi pesanan.

## Struktur Proyek

```text
luxe-shop/
├── assets/
│   └── vendor/
│       ├── bootstrap/          # Bootstrap 5 CSS & JS bundle lokal
│       └── bootstrap-icons/    # Bootstrap Icons CSS & font lokal (.woff, .woff2)
├── images/                     # Foto produk lokal
├── index.html                  # Halaman beranda & pencarian
├── produk.html                 # Halaman detail produk
├── keranjang.html              # Halaman keranjang belanja
├── checkout.html               # Halaman checkout pesanan
├── style.css                   # Tema warna kontras WCAG AA & komponen kustom
├── data-produk.js              # Sumber data tunggal seluruh produk
├── keranjang.js                # Utilitas bersama, state keranjang, kartu produk, & toast
├── navigasi.js                 # Validasi pencarian, modal alamat, & dropdown notifikasi
├── beranda.js                  # Render katalog & filter beranda
├── produk.js                   # Logika halaman detail produk
├── halaman-keranjang.js        # Logika halaman keranjang belanja
└── checkout.js                 # Logika halaman checkout & pembuatan pesanan
```

## Cara Menjalankan Secara Lokal (Offline)

Aplikasi tidak membutuhkan koneksi internet maupun proses build. Jalankan server statis lokal di direktori proyek:

```bash
# Menggunakan Python 3
python -m http.server 8000

# Atau menggunakan Node.js (jika tersedia paket lokal) / ekstensi Live Server di VS Code
```

Lalu buka `http://localhost:8000` di browser.
