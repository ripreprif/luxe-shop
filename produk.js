// Luxe Shop - logika halaman detail produk
// Data produk diambil dari data-produk.js, produk dipilih lewat alamat: produk.html?id=...

function pesanVideoKosong(teks) {
  return '<div class="alert alert-secondary mb-0">' + teksAman(teks || 'Video produk ini belum tersedia.') + '</div>';
}

// Render area video produk: mendukung video lokal (.mp4) maupun pratinjau YouTube ramah-offline
function renderVideoProduk(wadah, dataProduk) {
  if (!wadah) return;

  if (!dataProduk.video) {
    wadah.innerHTML = pesanVideoKosong('Video produk ini belum tersedia.');
    return;
  }

  // Embed YouTube: gunakan tombol muat manual agar halaman tetap bekerja penuh saat offline
  // tanpa memicu error jaringan otomatis saat halaman pertama dibuka.
  if (dataProduk.video.includes('youtube.com/embed') || dataProduk.video.includes('youtube-nocookie.com/embed')) {
    wadah.innerHTML =
      '<div class="bg-light border rounded-3 p-4 text-center">' +
        '<i class="bi bi-play-btn fs-1 text-primary d-block mb-2" aria-hidden="true"></i>' +
        '<p class="mb-3 small text-secondary">Video ulasan tersedia melalui YouTube (memerlukan koneksi internet).</p>' +
        '<button type="button" class="btn btn-outline-primary btn-sm" id="tombolMuatYoutube">' +
          '<i class="bi bi-play-fill" aria-hidden="true"></i> Muat video YouTube' +
        '</button>' +
        '<div id="pesanVideoOffline" class="text-danger small mt-2 d-none" role="status">Koneksi internet tidak terdeteksi. Hubungkan perangkat ke internet untuk memutar video.</div>' +
      '</div>';

    const tombolMuat = document.getElementById('tombolMuatYoutube');
    tombolMuat.addEventListener('click', function () {
      if (navigator.onLine === false) {
        document.getElementById('pesanVideoOffline').classList.remove('d-none');
        return;
      }
      wadah.innerHTML =
        '<div class="ratio ratio-16x9">' +
          '<iframe src="' + teksAman(dataProduk.video) + '" title="Video ' + teksAman(dataProduk.nama) + '" allowfullscreen loading="lazy"></iframe>' +
        '</div>';
    });
    return;
  }

  // File video lokal -> pakai <video>, tangani error jika berkas belum ada
  const atributPoster = dataProduk.gambar ? ' poster="' + teksAman(dataProduk.gambar) + '"' : '';
  wadah.innerHTML =
    '<div class="ratio ratio-16x9">' +
      '<video class="rounded-3 bg-dark" controls preload="metadata"' + atributPoster + '>' +
        '<source src="' + teksAman(dataProduk.video) + '" type="video/mp4">' +
        'Browser kamu tidak mendukung pemutar video.' +
      '</video>' +
    '</div>';

  const elemenVideo = wadah.querySelector('video');
  const elemenSource = wadah.querySelector('source');
  function tanganiGagalVideo() {
    wadah.innerHTML = pesanVideoKosong('Video produk ini belum tersedia.');
  }
  if (elemenVideo) elemenVideo.addEventListener('error', tanganiGagalVideo);
  if (elemenSource) elemenSource.addEventListener('error', tanganiGagalVideo);
}


// ============ 1. Cari produk berdasarkan id di alamat ============
const idProduk = new URLSearchParams(window.location.search).get('id');
const produk   = cariProduk(idProduk);

const areaProduk     = document.getElementById('areaProduk');
const produkTidakAda = document.getElementById('produkTidakAda');

if (!produk) {
  areaProduk.classList.add('d-none');
  produkTidakAda.classList.remove('d-none');
} else {
  inisialisasiHalamanProduk(produk);
}


// ============ 2. Isi halaman & pasang interaksi produk ============
function inisialisasiHalamanProduk(itemProduk) {
  let jumlah = itemProduk.stok > 0 ? 1 : 0;

  document.title = itemProduk.nama + ' - Luxe Shop';

  // Breadcrumb
  const tautanKategori = document.getElementById('tautanKategoriProduk');
  const breadcrumbNama = document.getElementById('breadcrumbNamaProduk');
  if (tautanKategori) {
    const namaKategori = itemProduk.kategori || 'Semua Produk';
    tautanKategori.textContent = namaKategori;
    tautanKategori.href = itemProduk.kategori
      ? 'index.html?kategori=' + encodeURIComponent(itemProduk.kategori)
      : 'index.html#semua-produk';
  }
  if (breadcrumbNama) {
    breadcrumbNama.textContent = itemProduk.nama;
  }

  // Info utama
  document.getElementById('gambarProduk').innerHTML      = buatGambar(itemProduk);
  document.getElementById('namaProduk').textContent      = itemProduk.nama;
  document.getElementById('ratingProduk').textContent    = itemProduk.rating;
  document.getElementById('terjualProduk').textContent   = itemProduk.terjual;
  document.getElementById('hargaProduk').textContent     = formatRupiah(itemProduk.harga);
  document.getElementById('ringkasanProduk').textContent = itemProduk.ringkasan;
  document.getElementById('stokProduk').textContent      = itemProduk.stok;
  document.getElementById('lokasiProduk').textContent    = itemProduk.lokasi;

  // Diskon & harga coret (hanya tampil jika ada)
  if (itemProduk.diskon > 0) {
    const badge = document.getElementById('badgeDiskon');
    badge.textContent = itemProduk.diskon + '% OFF';
    badge.classList.remove('d-none');

    const coret = document.getElementById('hargaCoret');
    coret.textContent = formatRupiah(itemProduk.hargaCoret);
    coret.classList.remove('d-none');
  }

  // Video produk
  renderVideoProduk(document.getElementById('areaVideo'), itemProduk);

  // Tab deskripsi: paragraf + daftar keunggulan
  document.getElementById('teksDeskripsi').textContent = itemProduk.deskripsi;

  const daftarFitur = document.getElementById('daftarFitur');
  daftarFitur.innerHTML = itemProduk.fitur.map(function (fitur) {
    return '<li>' + teksAman(fitur) + '</li>';
  }).join('');

  // Tab spesifikasi: tabel
  const tabel = document.getElementById('tabelSpesifikasi');
  tabel.innerHTML = itemProduk.spesifikasi.map(function (baris) {
    return (
      '<tr>' +
        '<th scope="row" class="text-secondary fw-normal w-25">' + teksAman(baris[0]) + '</th>' +
        '<td>' + teksAman(baris[1]) + '</td>' +
      '</tr>'
    );
  }).join('');

  // Kontrol jumlah & tombol aksi
  const tombolKurang    = document.getElementById('tombolKurang');
  const tombolTambah    = document.getElementById('tombolTambah');
  const tombolKeranjang = document.getElementById('tombolKeranjang');
  const tombolBeli      = document.getElementById('tombolBeli');

  function perbaruiTotal() {
    document.getElementById('jumlahProduk').textContent = jumlah;
    document.getElementById('totalProduk').textContent  = formatRupiah(itemProduk.harga * jumlah);
    tombolKurang.disabled    = jumlah <= 1;
    tombolTambah.disabled    = jumlah >= itemProduk.stok;
    tombolKeranjang.disabled = itemProduk.stok < 1;
    tombolBeli.disabled      = itemProduk.stok < 1;
  }

  tombolTambah.addEventListener('click', function () {
    if (jumlah < itemProduk.stok) {
      jumlah++;
      perbaruiTotal();
    }
  });

  tombolKurang.addEventListener('click', function () {
    if (jumlah > 1) {
      jumlah--;
      perbaruiTotal();
    }
  });

  // Tombol "Beli sekarang"
  tombolBeli.addEventListener('click', function () {
    if (itemProduk.stok < 1 || jumlah < 1) {
      tampilkanNotifikasi('Stok produk sedang habis.', false);
      return;
    }

    const barangCheckout = [{
      id:     itemProduk.id,
      nama:   itemProduk.nama,
      ikon:   itemProduk.ikon,
      gambar: itemProduk.gambar,
      harga:  itemProduk.harga,
      jumlah: Math.min(jumlah, itemProduk.stok)
    }];

    try {
      localStorage.setItem('barangCheckout', JSON.stringify(barangCheckout));
      localStorage.setItem('sumberCheckout', 'langsung');
    } catch (error) {
      tampilkanNotifikasi('Gagal menyiapkan checkout. Penyimpanan browser ditolak.', false);
      return;
    }

    window.location.href = 'checkout.html';
  });

  // Tombol "Tambah ke keranjang"
  tombolKeranjang.addEventListener('click', function () {
    const hasil = tambahKeKeranjang(itemProduk.id, jumlah);
    if (hasil === 'penuh') {
      tampilkanNotifikasi('Jumlah di keranjang sudah mencapai batas stok.', false, { judul: 'Keranjang' });
    } else if (hasil) {
      tampilkanNotifikasi('Produk ditambahkan ke keranjang.', true, { judul: 'Keranjang', tautanKeranjang: true });
    } else {
      tampilkanNotifikasi('Gagal menyimpan. Penyimpanan browser ditolak.', false, { judul: 'Keranjang' });
    }
  });

  tampilkanProdukLain(itemProduk);
  perbaruiTotal();
}


// ============ 3. Produk lainnya (maksimal 4, selain produk ini) ============
function tampilkanProdukLain(produkAktif) {
  const daftarLain = daftarProduk
    .filter(function (p) { return p.id !== produkAktif.id; })
    .slice(0, 4);

  const wadah = document.getElementById('produkLain');
  if (!wadah) return;

  wadah.innerHTML = daftarLain.map(function (p) {
    const diskon = p.diskon > 0
      ? '<span class="badge bg-primary-subtle text-primary mb-2">' + teksAman(p.diskon) + '% OFF</span>'
      : '';

    return (
      '<div class="col-6 col-lg-3">' +
        '<div class="bg-white border rounded-4 kartu-produk p-3 h-100 position-relative">' +
          '<a href="produk.html?id=' + encodeURIComponent(p.id) + '" class="stretched-link" aria-label="' + teksAman(p.nama) + '"></a>' +
          '<div class="gambar-produk sedang mb-3">' + buatGambar(p) + '</div>' +
          diskon +
          '<p class="small mb-1">' + teksAman(p.nama) + '</p>' +
          '<strong class="d-block mb-2">' + formatRupiah(p.harga) + '</strong>' +
          '<button type="button" class="btn btn-outline-primary btn-sm w-100 position-relative z-2" data-tambah-keranjang="' + teksAman(p.id) + '">' +
            '<i class="bi bi-cart-plus" aria-hidden="true"></i> Keranjang' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }).join('');
}
