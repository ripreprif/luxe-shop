// Luxe Shop - halaman utama: tampilan keranjang belanja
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
          <button class="btn btn-link btn-sm p-0 text-danger text-decoration-none tombol-hapus">🗑️ Hapus</button>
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
        emoji:  produk.emoji,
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


// ============ 7. Tampilkan / sembunyikan Keranjang & Rekomendasi ============
// Di awal keduanya tersembunyi. Baru muncul saat menu "Cart" diklik.
const areaKeranjang   = document.getElementById('keranjang');
const areaRekomendasi = document.getElementById('rekomendasi');

function bukaAreaKeranjang() {
  areaKeranjang.classList.remove('d-none');
  areaRekomendasi.classList.remove('d-none');
}

function tutupAreaKeranjang() {
  areaKeranjang.classList.add('d-none');
  areaRekomendasi.classList.add('d-none');
}

// Menu "Cart" -> tampilkan, menu "Home" -> sembunyikan lagi
document.querySelector('.navbar a[href="#keranjang"]').addEventListener('click', bukaAreaKeranjang);
document.querySelector('.navbar a[href="#beranda"]').addEventListener('click', tutupAreaKeranjang);

// Jika halaman dibuka dengan alamat index.html#keranjang
// (misalnya dari tombol "Lihat keranjang" di halaman produk)
function cekAlamat() {
  if (window.location.hash === '#keranjang') {
    bukaAreaKeranjang();
  }
}
cekAlamat();
window.addEventListener('hashchange', cekAlamat);


// ============ 8. Jalankan saat halaman dibuka ============
renderKeranjang();