// Luxe Shop - data semua produk (satu tempat untuk mengubah nama, harga, deskripsi, foto, video)
//
// Cara menambah produk baru: salin satu blok { ... }, ganti isinya,
// lalu arahkan kartu produk ke  produk.html?id=ID-PRODUKNYA
//
// Ikon  : nama ikon Bootstrap Icons (lihat icons.getbootstrap.com), tampil jika foto kosong
// Foto  : isi 'gambar' dengan 'images/nama-file.jpg'      (kosong = tampil ikon)
// Video : isi 'video'  dengan 'videos/nama-file.mp4'       (file sendiri)
//         atau alamat embed YouTube, contoh: 'https://www.youtube.com/embed/KODE_VIDEO'
//         (kosong = tampil pesan "Video belum tersedia")
//
// Catatan: rating, jumlah terjual, stok, dan lokasi di bawah hanya data contoh.

const daftarProduk = [

  // ================= Produk Flash Sale =================
  {
    id: 'macbook-air-m2',
    kategori: 'Electronic',
    nama: 'MacBook Air 13 inci M2 (2024)',
    ikon: 'bi-laptop',
    gambar: 'images/macbook_air_13_inci_m2_2024.webp',
    video: 'https://www.youtube.com/embed/VFPReCMxITg',
    harga: 17600000, hargaCoret: 19560000, diskon: 10,
    rating: 4.9, terjual: 312, stok: 24, lokasi: 'Jakarta Barat',
    ringkasan: 'Laptop tipis dan ringan bertenaga chip Apple M2.',
    deskripsi: 'MacBook Air hadir dengan chip Apple M2 yang cepat namun hemat daya. '
             + 'Desainnya tipis dan ringan sehingga mudah dibawa ke kampus, perpustakaan, atau kafe. '
             + 'Cocok untuk mengerjakan tugas, coding, hingga mengedit foto dan video ringan.',
    fitur: [
      'Chip Apple M2 yang cepat dan hemat daya',
      'Layar Liquid Retina yang tajam dan cerah',
      'Baterai tahan seharian untuk aktivitas kuliah'
    ],
    spesifikasi: [
      ['Chip', 'Apple M2 (8-core CPU)'],
      ['Layar', 'Liquid Retina 13,6 inci'],
      ['Memori', '8 GB'],
      ['Penyimpanan', '256 GB SSD'],
      ['Baterai', 'Hingga 18 jam pemakaian'],
      ['Berat', '1,24 kg']
    ]
  },
  {
    id: 'ipad-air-m2',
    kategori: 'Electronic',
    nama: 'iPad Air M2 (2024)',
    ikon: 'bi-tablet',
    gambar: 'images/ipad_air_m2_2024.avif',
    video: '',
    harga: 12800000, hargaCoret: 14220000, diskon: 10,
    rating: 4.8, terjual: 205, stok: 18, lokasi: 'Jakarta Barat',
    ringkasan: 'Tablet bertenaga chip M2 untuk mencatat, menggambar, dan hiburan.',
    deskripsi: 'iPad Air dengan chip M2 memberi performa laptop dalam bentuk tablet. '
             + 'Layarnya jernih dan nyaman untuk mencatat kuliah, menggambar, membaca, maupun menonton. '
             + 'Mendukung aksesori Apple Pencil sehingga cocok untuk mahasiswa dan desainer.',
    fitur: [
      'Chip M2 untuk multitasking yang lancar',
      'Layar Liquid Retina 11 inci',
      'Mendukung Apple Pencil untuk mencatat dan menggambar'
    ],
    spesifikasi: [
      ['Chip', 'Apple M2'],
      ['Layar', 'Liquid Retina 11 inci'],
      ['Penyimpanan', '128 GB'],
      ['Konektor', 'USB-C'],
      ['Aksesori', 'Mendukung Apple Pencil']
    ]
  },
  {
    id: 'apple-watch-ultra-2',
    kategori: 'Accessories',
    nama: 'Apple Watch Ultra 2 Ocean Band',
    ikon: 'bi-smartwatch',
    gambar: 'images/Apple_Watch_Ultra_2_Titanium_Blue_Ocean_Band_11zon.webp',
    video: '',
    harga: 12000000, hargaCoret: 12900000, diskon: 7,
    rating: 4.9, terjual: 148, stok: 12, lokasi: 'Surabaya',
    ringkasan: 'Jam tangan pintar bercasing titanium untuk olahraga dan petualangan.',
    deskripsi: 'Apple Watch Ultra 2 adalah jam tangan pintar paling tangguh dari Apple, '
             + 'dengan casing titanium dan layar yang sangat terang. '
             + 'Ocean Band membuatnya nyaman dipakai saat berenang, menyelam, maupun berolahraga di luar ruangan.',
    fitur: [
      'Casing titanium yang kuat dan ringan',
      'Layar sangat terang, tetap terbaca di bawah sinar matahari',
      'Tahan air hingga 100 meter dan baterai sampai 36 jam'
    ],
    spesifikasi: [
      ['Casing', 'Titanium 49 mm'],
      ['Tali', 'Ocean Band'],
      ['Tahan air', 'Hingga 100 meter'],
      ['Baterai', 'Hingga 36 jam'],
      ['Navigasi', 'GPS dual-frequency']
    ]
  },
  {
    id: 'sony-srs-xb23',
    kategori: 'Electronic',
    nama: 'Speaker Sony SRS-XB23',
    ikon: 'bi-speaker',
    gambar: 'images/Speaker_Sony_SRS_XB23.jpg',
    video: '',
    harga: 1600000, hargaCoret: 1880000, diskon: 15,
    rating: 4.8, terjual: 540, stok: 60, lokasi: 'Bandung',
    ringkasan: 'Speaker Bluetooth portabel dengan bass kuat dan tahan air.',
    deskripsi: 'Speaker Bluetooth portabel dengan fitur EXTRA BASS untuk suara yang bertenaga. '
             + 'Bodinya tahan air dan debu, jadi aman dibawa ke kolam, pantai, atau acara luar ruangan. '
             + 'Ukurannya ringkas sehingga mudah dimasukkan ke tas.',
    fitur: [
      'EXTRA BASS untuk suara yang bertenaga',
      'Tahan air dan debu (IP67)',
      'Baterai hingga 12 jam dan pengisian via USB-C'
    ],
    spesifikasi: [
      ['Konektivitas', 'Bluetooth'],
      ['Fitur suara', 'EXTRA BASS'],
      ['Ketahanan', 'IP67 (tahan air dan debu)'],
      ['Baterai', 'Hingga 12 jam'],
      ['Pengisian', 'USB-C']
    ]
  },

  // ================= Produk Rekomendasi =================
  {
    id: 'new-balance-550',
    kategori: 'Fashion',
    nama: "New Balance 550 Men's sneakers Shoes - Beige",
    ikon: 'bi-bag',
    gambar: '',
    video: '',
    harga: 4800000, hargaCoret: 0, diskon: 0,
    rating: 4.9, terjual: 816, stok: 35, lokasi: 'lakhai, Haboganj',
    ringkasan: 'Sneakers klasik warna beige yang mudah dipadukan.',
    deskripsi: 'Sneakers bergaya klasik dengan warna beige yang netral dan mudah dipadukan. '
             + 'Nyaman dipakai seharian, baik untuk kuliah, nongkrong, maupun bersantai.',
    fitur: ['Desain klasik yang tidak lekang waktu', 'Warna beige netral', 'Nyaman untuk dipakai harian'],
    spesifikasi: [['Warna', 'Beige'], ['Kategori', 'Sepatu sneakers pria'], ['Gaya', 'Klasik / casual']]
  },
  {
    id: 'iphone-14-pro-max',
    kategori: 'Electronic',
    nama: 'iPhone 14 Pro Max 2024 Black variant',
    ikon: 'bi-phone',
    gambar: '',
    video: '',
    harga: 17600000, hargaCoret: 19500000, diskon: 10,
    rating: 4.9, terjual: 816, stok: 9, lokasi: 'lakhai, Haboganj',
    ringkasan: 'Ponsel flagship dengan layar besar dan kamera 48 MP.',
    deskripsi: 'Ponsel flagship dengan layar besar, kamera utama beresolusi tinggi, '
             + 'dan performa kencang untuk game maupun multitasking. Varian warna hitam tampil elegan.',
    fitur: ['Chip A16 Bionic yang kencang', 'Kamera utama 48 MP', 'Layar Super Retina XDR 6,7 inci'],
    spesifikasi: [['Chip', 'A16 Bionic'], ['Layar', 'Super Retina XDR 6,7 inci'], ['Kamera utama', '48 MP'], ['Warna', 'Hitam']]
  },
  {
    id: 'air-buds',
    kategori: 'Accessories',
    nama: "Air buds for Men's sneakers - Beige",
    ikon: 'bi-headphones',
    gambar: '',
    video: '',
    harga: 599000, hargaCoret: 665000, diskon: 10,
    rating: 4.9, terjual: 816, stok: 80, lokasi: 'lakhai, Haboganj',
    ringkasan: 'Earbuds nirkabel sporty dengan case pengisi daya.',
    deskripsi: 'Earbuds nirkabel dengan desain sporty yang pas di telinga saat berolahraga. '
             + 'Dilengkapi case pengisi daya yang praktis dibawa ke mana saja.',
    fitur: ['Koneksi Bluetooth tanpa kabel', 'Desain sporty dengan pengait telinga', 'Case pengisi daya praktis'],
    spesifikasi: [['Konektivitas', 'Bluetooth'], ['Desain', 'Sporty, pengait telinga'], ['Aksesori', 'Case pengisi daya']]
  },
  {
    id: 'new-balance-tshirt',
    kategori: 'Fashion',
    nama: "New Balance 550 Men's sneakers T-shirt - Beige",
    ikon: 'bi-bag-heart',
    gambar: '',
    video: '',
    harga: 259000, hargaCoret: 0, diskon: 0,
    rating: 4.9, terjual: 816, stok: 120, lokasi: 'lakhai, Haboganj',
    ringkasan: 'Pakaian casual pria berwarna netral.',
    deskripsi: 'Pakaian casual pria dengan potongan nyaman untuk dipakai sehari-hari. '
             + 'Warnanya netral sehingga mudah dipadukan dengan celana apa saja.',
    fitur: ['Potongan nyaman', 'Warna netral mudah dipadukan', 'Cocok untuk gaya casual'],
    spesifikasi: [['Warna', 'Beige'], ['Kategori', 'Fashion pria'], ['Gaya', 'Casual']]
  }
];