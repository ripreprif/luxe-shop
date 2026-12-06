// Luxe Shop - logika keranjang belanja

// Ubah angka jadi tulisan rupiah, contoh: 15990000 -> "Rp 15.990.000"
function formatRupiah(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

// Ambil semua elemen yang dibutuhkan
const semuaItem      = document.querySelectorAll('.item-keranjang');
const checkboxSemua  = document.getElementById('pilihSemua');
const teksTotal      = document.getElementById('totalHarga');
const teksJumlah     = document.getElementById('jumlahDipilih');

// Hitung ulang total dari barang yang dicentang
function hitungTotal() {
  let total = 0;
  let jumlahBarang = 0;

  semuaItem.forEach(function (item) {
    const dicentang = item.querySelector('.pilih-item').checked;
    if (dicentang) {
      const harga  = parseInt(item.dataset.harga);
      const jumlah = parseInt(item.querySelector('.jumlah').textContent);
      total += harga * jumlah;
      jumlahBarang += jumlah;
    }
  });

  teksTotal.textContent  = formatRupiah(total);
  teksJumlah.textContent = jumlahBarang;
}

// Pasang aksi pada tiap barang
semuaItem.forEach(function (item) {
  const teksJumlahItem = item.querySelector('.jumlah');

  // Tombol +
  item.querySelector('.tombol-tambah').addEventListener('click', function () {
    teksJumlahItem.textContent = parseInt(teksJumlahItem.textContent) + 1;
    hitungTotal();
  });

  // Tombol − (minimal 1)
  item.querySelector('.tombol-kurang').addEventListener('click', function () {
    const sekarang = parseInt(teksJumlahItem.textContent);
    if (sekarang > 1) {
      teksJumlahItem.textContent = sekarang - 1;
      hitungTotal();
    }
  });

  // Checkbox tiap barang
  item.querySelector('.pilih-item').addEventListener('change', hitungTotal);
});

// Checkbox "Select All"
checkboxSemua.addEventListener('change', function () {
  semuaItem.forEach(function (item) {
    item.querySelector('.pilih-item').checked = checkboxSemua.checked;
  });
  hitungTotal();
});

// Hitung sekali saat halaman pertama dibuka
hitungTotal();


// ============ Tombol Checkout ============
// Simpan barang yang dicentang ke localStorage, lalu pindah ke halaman checkout
document.getElementById('tombolCheckout').addEventListener('click', function () {
  const barangDipilih = [];

  semuaItem.forEach(function (item) {
    if (item.querySelector('.pilih-item').checked) {
      barangDipilih.push({
        nama:   item.dataset.nama,
        emoji:  item.dataset.emoji,
        gambar: item.dataset.gambar,   // alamat foto (boleh kosong)
        harga:  parseInt(item.dataset.harga),
        jumlah: parseInt(item.querySelector('.jumlah').textContent)
      });
    }
  });

  if (barangDipilih.length === 0) {
    alert('Pilih minimal satu barang dulu.');
    return;
  }

  localStorage.setItem('barangCheckout', JSON.stringify(barangDipilih));
  window.location.href = 'checkout.html';
});


// ============ Tampilkan / sembunyikan Keranjang & Rekomendasi ============
// Di awal keduanya tersembunyi. Baru muncul saat menu "Cart" diklik.
const areaKeranjang   = document.getElementById('keranjang');
const areaRekomendasi = document.getElementById('rekomendasi');

function tampilkanKeranjang() {
  areaKeranjang.classList.remove('d-none');
  areaRekomendasi.classList.remove('d-none');
}

function sembunyikanKeranjang() {
  areaKeranjang.classList.add('d-none');
  areaRekomendasi.classList.add('d-none');
}

// Menu "Cart" di navbar -> tampilkan
document.querySelector('.navbar a[href="#keranjang"]')
  .addEventListener('click', tampilkanKeranjang);

// Menu "Home" di navbar -> sembunyikan lagi
document.querySelector('.navbar a[href="#beranda"]')
  .addEventListener('click', sembunyikanKeranjang);

// Jika halaman dibuka dengan alamat index.html#keranjang
// (misalnya dari tombol "Kembali ke keranjang" di halaman checkout)
if (window.location.hash === '#keranjang') {
  tampilkanKeranjang();
}