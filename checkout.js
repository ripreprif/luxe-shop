// Luxe Shop - logika halaman checkout

// ============ 1. Ambil barang yang dipilih dari halaman keranjang ============
const barangCheckout = JSON.parse(localStorage.getItem('barangCheckout')) || [];

const areaCheckout    = document.getElementById('areaCheckout');
const keranjangKosong = document.getElementById('keranjangKosong');
const daftarBarang    = document.getElementById('daftarBarang');
const teksSubtotal    = document.getElementById('subtotal');
const teksOngkir      = document.getElementById('ongkir');
const teksTotalBayar  = document.getElementById('totalBayar');

// (formatRupiah() ada di keranjang.js)

// ============ 2. Jika kosong, tampilkan pesan kosong ============
if (barangCheckout.length === 0) {
  areaCheckout.classList.add('d-none');
  keranjangKosong.classList.remove('d-none');
}

// ============ 3. Tampilkan daftar barang ============
let subtotal = 0;

barangCheckout.forEach(function (barang) {
  const totalBarang = barang.harga * barang.jumlah;

  // Pakai foto jika ada, kalau tidak pakai ikon
  const tampilanGambar = barang.gambar
    ? `<img src="${barang.gambar}" alt="${barang.nama}">`
    : `<i class="bi ${barang.ikon}"></i>`;
  subtotal += totalBarang;

  daftarBarang.innerHTML += `
    <div class="d-flex align-items-center gap-3 mb-3">
      <div class="gambar-produk kecil">${tampilanGambar}</div>
      <div class="flex-grow-1">
        <div>${barang.nama}</div>
        <small class="text-secondary">${formatRupiah(barang.harga)} × ${barang.jumlah}</small>
      </div>
      <strong>${formatRupiah(totalBarang)}</strong>
    </div>
  `;
});

// ============ 4. Hitung total (subtotal + ongkir) ============
function hitungTotal() {
  const pilihanKirim = document.querySelector('input[name="pengiriman"]:checked');
  const ongkir = parseInt(pilihanKirim.value);

  teksSubtotal.textContent   = formatRupiah(subtotal);
  teksOngkir.textContent     = formatRupiah(ongkir);
  teksTotalBayar.textContent = formatRupiah(subtotal + ongkir);
}

// Hitung ulang setiap kali metode pengiriman diganti
document.querySelectorAll('input[name="pengiriman"]').forEach(function (radio) {
  radio.addEventListener('change', hitungTotal);
});

hitungTotal();

// ============ 5. Tombol "Buat pesanan" ============
document.getElementById('tombolPesan').addEventListener('click', function () {
  // Jika barang berasal dari keranjang, hapus barang itu dari keranjang
  if (localStorage.getItem('sumberCheckout') === 'keranjang') {
    hapusItemSetelahDibeli(barangCheckout.map(function (barang) { return barang.id; }));
  }

  localStorage.removeItem('barangCheckout');
  localStorage.removeItem('sumberCheckout');
  new bootstrap.Modal(document.getElementById('modalBerhasil')).show();
});