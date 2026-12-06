// Luxe Shop - logika keranjang belanja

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
      const harga  = parseFloat(item.dataset.harga);
      const jumlah = parseInt(item.querySelector('.jumlah').textContent);
      total += harga * jumlah;
      jumlahBarang += jumlah;
    }
  });

  teksTotal.textContent  = 'USD $' + total.toFixed(2);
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
