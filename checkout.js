// Luxe Shop - logika halaman checkout

// ============ 1. Ambil barang yang dipilih dari halaman keranjang ============
const barangCheckout = JSON.parse(localStorage.getItem('barangCheckout')) || [];

const areaCheckout    = document.getElementById('areaCheckout');
const keranjangKosong = document.getElementById('keranjangKosong');
const daftarBarang    = document.getElementById('daftarBarang');
const teksSubtotal    = document.getElementById('subtotal');
const teksOngkir      = document.getElementById('ongkir');
const teksTotalBayar  = document.getElementById('totalBayar');

// Ubah angka jadi tulisan rupiah, contoh: 15990000 -> "Rp 15.990.000"
function formatHarga(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

// ============ 2. Jika kosong, tampilkan pesan kosong ============
if (barangCheckout.length === 0) {
  areaCheckout.classList.add('d-none');
  keranjangKosong.classList.remove('d-none');
}

// ============ 3. Tampilkan daftar barang ============
let subtotal = 0;

barangCheckout.forEach(function (barang) {
  const totalBarang = barang.harga * barang.jumlah;

  // Pakai foto jika ada, kalau tidak pakai emoji
  const tampilanGambar = barang.gambar
    ? `<img src="${barang.gambar}" alt="${barang.nama}">`
    : barang.emoji;
  subtotal += totalBarang;

  daftarBarang.innerHTML += `
    <div class="d-flex align-items-center gap-3 mb-3">
      <div class="gambar-produk kecil">${tampilanGambar}</div>
      <div class="flex-grow-1">
        <div>${barang.nama}</div>
        <small class="text-secondary">${formatHarga(barang.harga)} × ${barang.jumlah}</small>
      </div>
      <strong>${formatHarga(totalBarang)}</strong>
    </div>
  `;
});

// ============ 4. Hitung total (subtotal + ongkir) ============
function hitungTotal() {
  const pilihanKirim = document.querySelector('input[name="pengiriman"]:checked');
  const ongkir = parseInt(pilihanKirim.value);

  teksSubtotal.textContent   = formatHarga(subtotal);
  teksOngkir.textContent     = formatHarga(ongkir);
  teksTotalBayar.textContent = formatHarga(subtotal + ongkir);
}

// Hitung ulang setiap kali metode pengiriman diganti
document.querySelectorAll('input[name="pengiriman"]').forEach(function (radio) {
  radio.addEventListener('change', hitungTotal);
});

hitungTotal();

// ============ 5. Tombol "Buat pesanan" ============
document.getElementById('tombolPesan').addEventListener('click', function () {
  localStorage.removeItem('barangCheckout');   // keranjang dikosongkan
  new bootstrap.Modal(document.getElementById('modalBerhasil')).show();
});
