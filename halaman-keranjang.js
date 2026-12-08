// Luxe Shop - halaman keranjang (keranjang.html)
// Data keranjang diambil dari keranjang.js, data produk dari data-produk.js

// ============ 1. Elemen yang dibutuhkan ============
const wadahKeranjang  = document.getElementById('daftarKeranjang');
const keranjangKosong = document.getElementById('keranjangKosong');
const checkboxSemua   = document.getElementById('pilihSemua');
const teksTotal       = document.getElementById('totalHarga');
const teksJumlah      = document.getElementById('jumlahDipilih');
const tombolCheckout  = document.getElementById('tombolCheckout');


// ============ 2. Satu baris barang di keranjang ============
function buatBarisKeranjang(item, produk) {
  let infoDiskon = '';
  if (produk.diskon > 0) {
    infoDiskon =
      '<span class="badge bg-primary-subtle text-primary ms-2">' + teksAman(produk.diskon) + '% OFF</span>' +
      '<div class="text-decoration-line-through text-secondary small">' + formatRupiah(produk.hargaCoret) + '</div>';
  }

  const batasKurang = item.jumlah <= 1 ? 'disabled' : '';
  const batasTambah = item.jumlah >= produk.stok ? 'disabled' : '';

  return (
    '<div class="bg-white border rounded-4 p-3 mb-3 item-keranjang" data-id="' + teksAman(produk.id) + '">' +
      '<div class="row g-3 align-items-center">' +
        '<div class="col-auto">' +
          '<input class="form-check-input pilih-item" type="checkbox" ' +
                 (item.dipilih ? 'checked ' : '') +
                 'aria-label="Pilih ' + teksAman(produk.nama) + '">' +
        '</div>' +
        '<div class="col-auto">' +
          '<a href="produk.html?id=' + encodeURIComponent(produk.id) + '" class="gambar-produk kecil text-decoration-none">' +
            buatGambar(produk) +
          '</a>' +
        '</div>' +
        '<div class="col">' +
          '<a href="produk.html?id=' + encodeURIComponent(produk.id) + '" class="small text-secondary text-decoration-none">' + teksAman(produk.nama) + '</a>' +
          '<div>' +
            '<span class="fw-semibold">' + formatRupiah(produk.harga) + '</span>' +
            infoDiskon +
          '</div>' +
          '<div class="small text-secondary mb-1">Stok: ' + teksAman(produk.stok) + '</div>' +
          '<button type="button" class="btn btn-link btn-sm p-0 text-danger text-decoration-none tombol-hapus"><i class="bi bi-trash" aria-hidden="true"></i> Hapus</button>' +
        '</div>' +
        '<div class="col-12 col-md-auto">' +
          '<div class="d-flex align-items-center justify-content-end gap-2">' +
            '<button type="button" class="btn btn-sm btn-outline-primary tombol-kurang" aria-label="Kurangi jumlah ' + teksAman(produk.nama) + '" ' + batasKurang + '>−</button>' +
            '<span class="fw-semibold px-1">' + teksAman(item.jumlah) + '</span>' +
            '<button type="button" class="btn btn-sm btn-outline-primary tombol-tambah" aria-label="Tambah jumlah ' + teksAman(produk.nama) + '" ' + batasTambah + '>+</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}


// ============ 3. Tampilkan seluruh keranjang ============
function renderKeranjang() {
  const keranjang = ambilKeranjang();
  const barisHtml = [];

  keranjang.forEach(function (item) {
    const produk = cariProduk(item.id);
    if (produk) {
      barisHtml.push(buatBarisKeranjang(item, produk));
    }
  });

  wadahKeranjang.innerHTML = barisHtml.join('');

  const adaBarang = barisHtml.length > 0;
  keranjangKosong.classList.toggle('d-none', adaBarang);
  checkboxSemua.disabled = !adaBarang;

  hitungTotal();
}


// ============ 4. Hitung total barang yang dicentang ============
function hitungTotal() {
  const keranjang = ambilKeranjang();
  let total = 0;
  let jumlahBarang = 0;

  keranjang.forEach(function (item) {
    const produk = cariProduk(item.id);
    if (item.dipilih && produk) {
      total += produk.harga * item.jumlah;
      jumlahBarang += item.jumlah;
    }
  });

  teksTotal.textContent  = formatRupiah(total);
  teksJumlah.textContent = jumlahBarang;

  checkboxSemua.checked = keranjang.length > 0 && keranjang.every(function (item) {
    return item.dipilih;
  });
}


// ============ 5. Aksi di dalam keranjang (+, −, hapus, centang) ============
wadahKeranjang.addEventListener('click', function (event) {
  const baris = event.target.closest('.item-keranjang');
  if (!baris) return;
  const id = baris.dataset.id;

  if (event.target.closest('.tombol-tambah')) {
    const hasil = ubahJumlah(id, +1);
    if (hasil === 'penuh') {
      tampilkanNotifikasi('Jumlah sudah mencapai batas stok.', false, { judul: 'Keranjang' });
    }
  } else if (event.target.closest('.tombol-kurang')) {
    ubahJumlah(id, -1);
  } else if (event.target.closest('.tombol-hapus')) {
    hapusDariKeranjang(id);
  } else {
    return;
  }
});

wadahKeranjang.addEventListener('change', function (event) {
  if (!event.target.classList.contains('pilih-item')) return;

  const id = event.target.closest('.item-keranjang').dataset.id;
  aturDipilih(id, event.target.checked);
});

checkboxSemua.addEventListener('change', function () {
  aturSemuaDipilih(checkboxSemua.checked);
});

// Sinkronkan tampilan keranjang setiap kali data keranjang berubah
// (termasuk saat pengguna menambah barang dari bagian "Recommend For You")
window.addEventListener('keranjang:berubah', renderKeranjang);


// ============ 6. Tombol Checkout ============
tombolCheckout.addEventListener('click', function () {
  const barangDipilih = [];

  ambilKeranjang().forEach(function (item) {
    const produk = cariProduk(item.id);
    if (item.dipilih && produk) {
      barangDipilih.push({
        id:     produk.id,
        nama:   produk.nama,
        ikon:   produk.ikon,
        gambar: produk.gambar,
        harga:  produk.harga,
        jumlah: item.jumlah
      });
    }
  });

  if (barangDipilih.length === 0) {
    tampilkanNotifikasi('Pilih minimal satu barang terlebih dahulu untuk checkout.', false, { judul: 'Keranjang' });
    return;
  }

  try {
    localStorage.setItem('barangCheckout', JSON.stringify(barangDipilih));
    localStorage.setItem('sumberCheckout', 'keranjang');
  } catch (error) {
    tampilkanNotifikasi('Gagal menyiapkan checkout. Penyimpanan browser ditolak.', false);
    return;
  }

  window.location.href = 'checkout.html';
});


// ============ 7. Rekomendasi produk ============
const idRekomendasi = ['new-balance-550', 'iphone-14-pro-max', 'air-buds', 'new-balance-tshirt'];

function renderRekomendasi() {
  const wadah = document.getElementById('rekomendasi');
  if (!wadah) return;

  const kartuHtml = [];
  idRekomendasi.forEach(function (id) {
    const produk = cariProduk(id);
    if (!produk) return;

    const infoDiskon = produk.diskon > 0
      ? '<span class="badge bg-primary-subtle text-primary mb-2">' + teksAman(produk.diskon) + '% OFF</span>'
      : '';
    const hargaCoret = produk.diskon > 0
      ? '<div class="text-decoration-line-through text-secondary small">' + formatRupiah(produk.hargaCoret) + '</div>'
      : '';

    kartuHtml.push(
      '<div class="col-6 col-lg-3">' +
        '<div class="bg-white border rounded-4 kartu-produk p-3 h-100 position-relative">' +
          '<a href="produk.html?id=' + encodeURIComponent(produk.id) + '" class="stretched-link" aria-label="' + teksAman(produk.nama) + '"></a>' +
          '<div class="gambar-produk sedang mb-3">' + buatGambar(produk) + '</div>' +
          infoDiskon +
          '<p class="small mb-1">' + teksAman(produk.nama) + '</p>' +
          '<strong class="d-block fs-5">' + formatRupiah(produk.harga) + '</strong>' +
          hargaCoret +
          '<small class="text-secondary d-block mb-2">' +
            '<i class="bi bi-star-fill text-warning" aria-hidden="true"></i> ' + teksAman(produk.rating) + ' · ' + teksAman(produk.terjual) + ' terjual' +
          '</small>' +
          '<button type="button" class="btn btn-outline-primary btn-sm w-100 position-relative z-2" data-tambah-keranjang="' + teksAman(produk.id) + '">' +
            '<i class="bi bi-cart-plus" aria-hidden="true"></i> Keranjang' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  });

  wadah.innerHTML = kartuHtml.join('');
}


// ============ 8. Jalankan saat halaman dibuka ============
renderKeranjang();
renderRekomendasi();
