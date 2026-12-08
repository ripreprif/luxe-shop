// Luxe Shop - logika halaman checkout

function ambilBarangCheckout() {
  try {
    const mentah = JSON.parse(localStorage.getItem('barangCheckout'));
    if (!Array.isArray(mentah)) return [];

    return mentah.reduce(function (daftarValid, item) {
      if (!item || typeof item.id !== 'string') return daftarValid;
      const produk = cariProduk(item.id);
      if (!produk || produk.stok < 1) return daftarValid;

      const jumlahAngka = parseInt(item.jumlah, 10);
      if (!Number.isFinite(jumlahAngka) || jumlahAngka < 1) return daftarValid;

      daftarValid.push({
        id:     produk.id,
        nama:   produk.nama,
        ikon:   produk.ikon,
        gambar: produk.gambar,
        harga:  produk.harga,
        jumlah: Math.min(jumlahAngka, produk.stok)
      });
      return daftarValid;
    }, []);
  } catch (error) {
    return [];
  }
}

const barangCheckout  = ambilBarangCheckout();
const sumberCheckout  = localStorage.getItem('sumberCheckout') || 'keranjang';

const areaCheckout    = document.getElementById('areaCheckout');
const keranjangKosong = document.getElementById('keranjangKosong');
const daftarBarang    = document.getElementById('daftarBarang');
const teksSubtotal    = document.getElementById('subtotal');
const teksOngkir      = document.getElementById('ongkir');
const teksTotalBayar  = document.getElementById('totalBayar');
const tombolPesan     = document.getElementById('tombolPesan');

// Sesuaikan tautan kembali jika pembeli datang dari tombol "Beli sekarang" di halaman produk
const tautanKembali = document.getElementById('tautanKembaliCheckout');
const teksKembali   = document.getElementById('teksKembaliCheckout');
if (sumberCheckout === 'langsung' && barangCheckout.length === 1 && tautanKembali && teksKembali) {
  tautanKembali.href = 'produk.html?id=' + encodeURIComponent(barangCheckout[0].id);
  teksKembali.textContent = 'Kembali ke produk';
}

if (barangCheckout.length === 0) {
  areaCheckout.classList.add('d-none');
  keranjangKosong.classList.remove('d-none');
} else {
  inisialisasiCheckout();
}

function inisialisasiCheckout() {
  let subtotal = 0;
  let totalUnit = 0;

  daftarBarang.innerHTML = barangCheckout.map(function (barang, indeks) {
    const totalBarang = barang.harga * barang.jumlah;
    subtotal += totalBarang;
    totalUnit += barang.jumlah;
    const kelasBatas = indeks < barangCheckout.length - 1 ? ' pb-3 mb-3 border-bottom' : '';

    return (
      '<div class="d-flex flex-wrap flex-sm-nowrap align-items-center gap-2 gap-sm-3' + kelasBatas + '">' +
        '<a href="produk.html?id=' + encodeURIComponent(barang.id) + '" class="gambar-produk kecil flex-shrink-0 text-decoration-none">' +
          buatGambar(barang) +
        '</a>' +
        '<div class="flex-grow-1 min-w-0">' +
          '<a href="produk.html?id=' + encodeURIComponent(barang.id) + '" class="fw-medium text-dark text-decoration-none d-block text-break">' + teksAman(barang.nama) + '</a>' +
          '<div class="small text-secondary">' + formatRupiah(barang.harga) + ' × ' + teksAman(barang.jumlah) + '</div>' +
        '</div>' +
        '<strong class="ms-auto text-primary text-nowrap">' + formatRupiah(totalBarang) + '</strong>' +
      '</div>'
    );
  }).join('');

  function ambilOngkir() {
    const pilihanKirim = document.querySelector('input[name="pengiriman"]:checked');
    const nilai = pilihanKirim ? parseInt(pilihanKirim.value, 10) : 0;
    return Number.isFinite(nilai) ? nilai : 0;
  }

  function hitungTotal() {
    const ongkir = ambilOngkir();
    teksSubtotal.textContent   = formatRupiah(subtotal);
    teksOngkir.textContent     = formatRupiah(ongkir);
    teksTotalBayar.textContent = formatRupiah(subtotal + ongkir);
  }

  document.querySelectorAll('input[name="pengiriman"]').forEach(function (radio) {
    radio.addEventListener('change', hitungTotal);
  });

  hitungTotal();

  // Submit form checkout
  areaCheckout.addEventListener('submit', function (event) {
    event.preventDefault();

    const alamat = ambilAlamat();
    if (!alamatValid(alamat)) {
      tampilkanNotifikasi('Lengkapi alamat pengiriman yang valid terlebih dahulu.', false);
      if (typeof window.bukaModalAlamat === 'function') {
        window.bukaModalAlamat();
      }
      return;
    }

    const pilihanKirim = document.querySelector('input[name="pengiriman"]:checked');
    const pilihanBayar = document.querySelector('input[name="pembayaran"]:checked');
    if (!pilihanKirim || !pilihanBayar) {
      tampilkanNotifikasi('Pilih metode pengiriman dan pembayaran terlebih dahulu.', false);
      return;
    }

    const catatanEl = document.getElementById('catatanPenjual');
    const catatan = catatanEl ? catatanEl.value.trim().slice(0, 200) : '';
    const ongkir = ambilOngkir();
    const totalAkhir = subtotal + ongkir;
    const metodeBayar = pilihanBayar.value || 'Pembayaran dipilih';
    const metodeKirim = pilihanKirim.getAttribute('data-label-pengiriman') || 'Reguler';

    // Nonaktifkan tombol untuk mencegah pengiriman ganda
    tombolPesan.disabled = true;

    if (sumberCheckout === 'keranjang') {
      hapusItemSetelahDibeli(barangCheckout.map(function (barang) { return barang.id; }));
    }

    tambahNotifikasi(
      'Pesanan ' + totalUnit + ' barang (' + formatRupiah(totalAkhir) + ') via ' + metodeBayar + ' sedang diproses.'
    );

    try {
      localStorage.removeItem('barangCheckout');
      localStorage.removeItem('sumberCheckout');
    } catch (error) {
      // abaikan jika storage dibatasi
    }

    const ringkasanEl = document.getElementById('ringkasanPesananBerhasil');
    if (ringkasanEl) {
      ringkasanEl.innerHTML =
        '<div><strong>Penerima:</strong> ' + teksAman(alamat.nama) + ' (' + teksAman(alamat.telepon) + ')</div>' +
        '<div><strong>Pengiriman:</strong> ' + teksAman(metodeKirim) + ' · ' + teksAman(alamat.alamat) + '</div>' +
        '<div><strong>Pembayaran:</strong> ' + teksAman(metodeBayar) + ' · <strong>' + formatRupiah(totalAkhir) + '</strong></div>' +
        (catatan ? '<div><strong>Catatan:</strong> ' + teksAman(catatan) + '</div>' : '');
      ringkasanEl.classList.remove('d-none');
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalBerhasil')).show();
  });
}
