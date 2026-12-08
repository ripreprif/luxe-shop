// Luxe Shop - halaman keranjang (keranjang.html)
// Data keranjang diambil dari keranjang.js, data produk dari data-produk.js

// ============ 1. Elemen yang dibutuhkan ============
const wadahKeranjang  = document.getElementById('daftarKeranjang');
const keranjangKosong = document.getElementById('keranjangKosong');
const checkboxSemua   = document.getElementById('pilihSemua');
const teksTotal       = document.getElementById('totalHarga');
const teksJumlah      = document.getElementById('jumlahDipilih');


// ============ 2. Satu baris barang di keranjang ============
// Memakai grid Bootstrap (row/col): di laptop semuanya sebaris,
// di HP tombol jumlah turun ke baris bawah supaya harga tidak terpotong.
function buatBarisKeranjang(item, produk) {
  // Badge diskon & harga coret hanya jika produk sedang diskon
  let infoDiskon = '';
  if (produk.diskon > 0) {
    infoDiskon = `
      <span class="badge bg-primary-subtle text-primary ms-2">${produk.diskon}% OFF</span>
      <div class="text-decoration-line-through text-secondary small">${formatRupiah(produk.hargaCoret)}</div>
    `;
  }

  return `
    <div class="bg-white border rounded-4 p-3 mb-3 item-keranjang" data-id="${produk.id}">
      <div class="row g-3 align-items-center">

        <!-- Centang -->
        <div class="col-auto">
          <input class="form-check-input pilih-item" type="checkbox"
                 ${item.dipilih ? 'checked' : ''} aria-label="Pilih ${produk.nama}">
        </div>

        <!-- Foto -->
        <div class="col-auto">
          <a href="produk.html?id=${produk.id}" class="gambar-produk kecil text-decoration-none">
            ${buatGambar(produk)}
          </a>
        </div>

        <!-- Nama, harga, tombol hapus -->
        <div class="col">
          <a href="produk.html?id=${produk.id}" class="small text-secondary text-decoration-none">${produk.nama}</a>
          <div>
            <span class="fw-semibold">${formatRupiah(produk.harga)}</span>
            ${infoDiskon}
          </div>
          <button class="btn btn-link btn-sm p-0 text-danger text-decoration-none tombol-hapus"><i class="bi bi-trash"></i> Hapus</button>
        </div>

        <!-- Jumlah (di HP pindah ke baris sendiri) -->
        <div class="col-12 col-md-auto">
          <div class="d-flex align-items-center justify-content-end gap-2">
            <button class="btn btn-sm btn-outline-primary tombol-kurang" aria-label="Kurangi jumlah">−</button>
            <span class="fw-semibold">${item.jumlah}</span>
            <button class="btn btn-sm btn-outline-primary tombol-tambah" aria-label="Tambah jumlah">+</button>
          </div>
        </div>

      </div>
    </div>
  `;
}


// ============ 3. Tampilkan seluruh keranjang ============
function renderKeranjang() {
  const keranjang = ambilKeranjang();

  wadahKeranjang.innerHTML = '';
  keranjang.forEach(function (item) {
    const produk = cariProduk(item.id);
    if (produk) {
      wadahKeranjang.innerHTML += buatBarisKeranjang(item, produk);
    }
  });

  // Pesan "keranjang kosong" hanya tampil jika tidak ada barang
  keranjangKosong.classList.toggle('d-none', keranjang.length > 0);
  checkboxSemua.disabled = keranjang.length === 0;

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

  // "Select All" otomatis tercentang jika semua barang dipilih
  checkboxSemua.checked = keranjang.length > 0 && keranjang.every(function (item) {
    return item.dipilih;
  });
}


// ============ 5. Aksi di dalam keranjang (+, −, hapus, centang) ============
// Satu pendengar untuk seluruh daftar, karena isinya dibuat ulang setiap kali berubah.
wadahKeranjang.addEventListener('click', function (event) {
  const baris = event.target.closest('.item-keranjang');
  if (!baris) return;
  const id = baris.dataset.id;

  if (event.target.closest('.tombol-tambah')) ubahJumlah(id, +1);
  else if (event.target.closest('.tombol-kurang')) ubahJumlah(id, -1);
  else if (event.target.closest('.tombol-hapus')) hapusDariKeranjang(id);
  else return;

  renderKeranjang();
});

wadahKeranjang.addEventListener('change', function (event) {
  if (!event.target.classList.contains('pilih-item')) return;

  const id = event.target.closest('.item-keranjang').dataset.id;
  aturDipilih(id, event.target.checked);
  hitungTotal();
});

// "Select All"
checkboxSemua.addEventListener('change', function () {
  aturSemuaDipilih(checkboxSemua.checked);
  renderKeranjang();
});


// ============ 6. Tombol Checkout ============
// Kirim barang yang dicentang ke halaman checkout lewat localStorage
document.getElementById('tombolCheckout').addEventListener('click', function () {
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
    alert('Pilih minimal satu barang dulu.');
    return;
  }

  localStorage.setItem('barangCheckout', JSON.stringify(barangDipilih));
  localStorage.setItem('sumberCheckout', 'keranjang');   // supaya barang ini dihapus dari keranjang setelah dipesan
  window.location.href = 'checkout.html';
});


// ============ 7. Rekomendasi produk ============
// Daftar id produk yang direkomendasikan (data lengkapnya ada di data-produk.js)
const idRekomendasi = ['new-balance-550', 'iphone-14-pro-max', 'air-buds', 'new-balance-tshirt'];

function renderRekomendasi() {
  const wadah = document.getElementById('rekomendasi');

  idRekomendasi.forEach(function (id) {
    const produk = cariProduk(id);
    if (!produk) return;

    // Badge diskon & harga coret hanya jika ada diskon
    let infoDiskon = '';
    if (produk.diskon > 0) {
      infoDiskon = `
        <span class="badge bg-primary-subtle text-primary mb-2">${produk.diskon}% OFF</span>`;
    }
    const hargaCoret = produk.diskon > 0
      ? `<div class="text-decoration-line-through text-secondary small">${formatRupiah(produk.hargaCoret)}</div>`
      : '';

    wadah.innerHTML += `
      <div class="col-6 col-lg-3">
        <div class="bg-white border rounded-4 kartu-produk p-3 h-100 position-relative">
          <a href="produk.html?id=${produk.id}" class="stretched-link" aria-label="${produk.nama}"></a>
          <div class="gambar-produk sedang mb-3">${buatGambar(produk)}</div>
          ${infoDiskon}
          <p class="small mb-1">${produk.nama}</p>
          <strong class="d-block fs-5">${formatRupiah(produk.harga)}</strong>
          ${hargaCoret}
          <small class="text-secondary d-block mb-2">
            <i class="bi bi-star-fill text-warning"></i> ${produk.rating} · ${produk.terjual} sold
          </small>
          <button class="btn btn-outline-primary btn-sm w-100 position-relative z-2" data-tambah-keranjang="${produk.id}">
            <i class="bi bi-cart-plus"></i> Keranjang
          </button>
        </div>
      </div>
    `;
  });
}


// ============ 8. Jalankan saat halaman dibuka ============
renderKeranjang();
renderRekomendasi();