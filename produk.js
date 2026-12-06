// Luxe Shop - logika halaman detail produk
// Data produk diambil dari data-produk.js, produk dipilih lewat alamat: produk.html?id=...

// ============ 1. Fungsi bantu ============
// (formatRupiah() dan buatGambar() ada di keranjang.js)

// Video: bisa file sendiri (.mp4) atau embed YouTube. Kosong = pesan "belum tersedia".
// Class "ratio ratio-16x9" dari Bootstrap menjaga video tetap berbentuk 16:9 di semua layar.
function buatVideo(produk) {
  if (!produk.video) {
    return '<div class="alert alert-secondary mb-0">Video produk ini belum tersedia.</div>';
  }

  // Embed YouTube -> pakai <iframe>
  if (produk.video.includes('youtube.com/embed') || produk.video.includes('youtube-nocookie.com/embed')) {
    return `
      <div class="ratio ratio-16x9">
        <iframe src="${produk.video}" title="Video ${produk.nama}" allowfullscreen></iframe>
      </div>`;
  }

  // File video sendiri -> pakai <video>, foto produk menjadi gambar sampul (poster)
  return `
    <div class="ratio ratio-16x9">
      <video class="rounded-3 bg-dark" controls preload="metadata" poster="${produk.gambar}">
        <source src="${produk.video}" type="video/mp4">
        Browser kamu tidak mendukung pemutar video.
      </video>
    </div>`;
}

// Jumlah yang dipilih. Harus dideklarasikan di atas, sebelum isiHalaman() dijalankan.
let jumlah = 1;

// ============ 2. Cari produk berdasarkan id di alamat ============
const idProduk = new URLSearchParams(window.location.search).get('id');
const produk   = daftarProduk.find(function (p) { return p.id === idProduk; });

const areaProduk     = document.getElementById('areaProduk');
const produkTidakAda = document.getElementById('produkTidakAda');

if (!produk) {
  // Id tidak dikenal: tampilkan pesan, sembunyikan sisanya
  areaProduk.classList.add('d-none');
  produkTidakAda.classList.remove('d-none');
} else {
  isiHalaman();
}

// ============ 3. Isi halaman dengan data produk ============
function isiHalaman() {
  document.title = produk.nama + ' - Luxe Shop';

  // Info utama
  document.getElementById('gambarProduk').innerHTML      = buatGambar(produk);
  document.getElementById('namaProduk').textContent      = produk.nama;
  document.getElementById('ratingProduk').textContent    = produk.rating;
  document.getElementById('terjualProduk').textContent   = produk.terjual;
  document.getElementById('hargaProduk').textContent     = formatRupiah(produk.harga);
  document.getElementById('ringkasanProduk').textContent = produk.ringkasan;
  document.getElementById('stokProduk').textContent      = produk.stok;
  document.getElementById('lokasiProduk').textContent    = produk.lokasi;

  // Diskon & harga coret (hanya tampil jika ada)
  if (produk.diskon > 0) {
    const badge = document.getElementById('badgeDiskon');
    badge.textContent = produk.diskon + '% OFF';
    badge.classList.remove('d-none');

    const coret = document.getElementById('hargaCoret');
    coret.textContent = formatRupiah(produk.hargaCoret);
    coret.classList.remove('d-none');
  }

  // Video produk
  document.getElementById('areaVideo').innerHTML = buatVideo(produk);

  // Tab deskripsi: paragraf + daftar keunggulan
  document.getElementById('teksDeskripsi').textContent = produk.deskripsi;

  const daftarFitur = document.getElementById('daftarFitur');
  produk.fitur.forEach(function (fitur) {
    daftarFitur.innerHTML += `<li>${fitur}</li>`;
  });

  // Tab spesifikasi: tabel
  const tabel = document.getElementById('tabelSpesifikasi');
  produk.spesifikasi.forEach(function (baris) {
    tabel.innerHTML += `
      <tr>
        <th class="text-secondary fw-normal w-25">${baris[0]}</th>
        <td>${baris[1]}</td>
      </tr>
    `;
  });

  tampilkanProdukLain();
  perbaruiTotal();
}

// ============ 4. Pilih jumlah ============
function perbaruiTotal() {
  document.getElementById('jumlahProduk').textContent = jumlah;
  document.getElementById('totalProduk').textContent  = formatRupiah(produk.harga * jumlah);
}

document.getElementById('tombolTambah').addEventListener('click', function () {
  if (jumlah < produk.stok) {     // tidak boleh melebihi stok
    jumlah++;
    perbaruiTotal();
  }
});

document.getElementById('tombolKurang').addEventListener('click', function () {
  if (jumlah > 1) {               // minimal 1
    jumlah--;
    perbaruiTotal();
  }
});

// ============ 5. Tombol "Beli sekarang" ============
// Simpan produk ke localStorage (format sama dengan keranjang), lalu buka checkout
document.getElementById('tombolBeli').addEventListener('click', function () {
  const barangCheckout = [{
    id:     produk.id,
    nama:   produk.nama,
    ikon:   produk.ikon,
    gambar: produk.gambar,
    harga:  produk.harga,
    jumlah: jumlah
  }];

  localStorage.setItem('barangCheckout', JSON.stringify(barangCheckout));
  localStorage.setItem('sumberCheckout', 'langsung');
  window.location.href = 'checkout.html';
});

// ============ 5b. Tombol "Tambah ke keranjang" ============
document.getElementById('tombolKeranjang').addEventListener('click', function () {
  const berhasil = tambahKeKeranjang(produk.id, jumlah);

  // tampilkanNotifikasi() ada di keranjang.js (Toast Bootstrap)
  tampilkanNotifikasi(
    berhasil ? 'Produk ditambahkan ke keranjang.'
             : 'Gagal menyimpan. Buka situs lewat server lokal (mis. Live Server di VS Code).',
    berhasil
  );
});

// ============ 6. Produk lainnya (maksimal 4, selain produk ini) ============
function tampilkanProdukLain() {
  const daftarLain = daftarProduk
    .filter(function (p) { return p.id !== produk.id; })
    .slice(0, 4);

  const wadah = document.getElementById('produkLain');

  daftarLain.forEach(function (p) {
    wadah.innerHTML += `
      <div class="col-6 col-lg-3">
        <div class="bg-white border rounded-4 kartu-produk p-3 h-100 position-relative">
          <a href="produk.html?id=${p.id}" class="stretched-link" aria-label="${p.nama}"></a>
          <div class="gambar-produk sedang mb-3">${buatGambar(p)}</div>
          <p class="small mb-1">${p.nama}</p>
          <strong class="d-block mb-2">${formatRupiah(p.harga)}</strong>
          <button class="btn btn-outline-primary btn-sm w-100 position-relative z-2" data-tambah-keranjang="${p.id}">
            <i class="bi bi-cart-plus"></i> Keranjang
          </button>
        </div>
      </div>
    `;
  });
}