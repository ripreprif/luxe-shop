// Luxe Shop - fungsi bersama untuk semua halaman (keranjang, format rupiah, gambar)
// Wajib dimuat SETELAH data-produk.js
//
// Keranjang disimpan di localStorage browser dengan bentuk seperti ini:
//   [ { id: 'macbook-air-m2', jumlah: 2, dipilih: true }, ... ]
// Hanya id & jumlah yang disimpan. Nama, harga, dan foto selalu diambil dari data-produk.js,
// jadi kalau harga diubah di sana, keranjang ikut berubah.

const KUNCI_KERANJANG = 'keranjang';


// ============ 1. Fungsi bantu ============

// Ubah angka jadi tulisan rupiah, contoh: 15990000 -> "Rp 15.990.000"
function formatRupiah(angka) {
  return 'Rp ' + angka.toLocaleString('id-ID');
}

// Cari data produk berdasarkan id
function cariProduk(id) {
  return daftarProduk.find(function (p) { return p.id === id; });
}

// Foto jika ada, kalau tidak ada pakai ikon Bootstrap Icons
function buatGambar(produk) {
  if (produk.gambar) {
    return `<img src="${produk.gambar}" alt="${produk.nama}">`;
  }
  return `<i class="bi ${produk.ikon}"></i>`;
}


// ============ 2. Baca & simpan keranjang ============

function ambilKeranjang() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_KERANJANG)) || [];
  } catch (error) {
    return [];   // data rusak -> anggap keranjang kosong
  }
}

// Mengembalikan true jika berhasil, false jika browser menolak (mis. penyimpanan diblokir)
function simpanKeranjang(keranjang) {
  try {
    localStorage.setItem(KUNCI_KERANJANG, JSON.stringify(keranjang));
  } catch (error) {
    return false;
  }
  perbaruiBadge();
  return true;
}


// ============ 3. Aksi keranjang ============

// Tambah produk. Jika sudah ada di keranjang, jumlahnya ditambah (maksimal sebanyak stok).
function tambahKeKeranjang(id, jumlah) {
  const produk = cariProduk(id);
  if (!produk) return false;

  const keranjang = ambilKeranjang();
  const sudahAda  = keranjang.find(function (item) { return item.id === id; });

  if (sudahAda) {
    sudahAda.jumlah = Math.min(sudahAda.jumlah + jumlah, produk.stok);
  } else {
    keranjang.push({ id: id, jumlah: Math.min(jumlah, produk.stok), dipilih: true });
  }
  return simpanKeranjang(keranjang);
}

// Kurangi / tambah jumlah (minimal 1, maksimal stok)
function ubahJumlah(id, selisih) {
  const produk    = cariProduk(id);
  const keranjang = ambilKeranjang();
  const item      = keranjang.find(function (i) { return i.id === id; });
  if (!item || !produk) return;

  item.jumlah = Math.max(1, Math.min(item.jumlah + selisih, produk.stok));
  simpanKeranjang(keranjang);
}

// Centang / hapus centang satu barang
function aturDipilih(id, nilai) {
  const keranjang = ambilKeranjang();
  const item      = keranjang.find(function (i) { return i.id === id; });
  if (!item) return;

  item.dipilih = nilai;
  simpanKeranjang(keranjang);
}

// Centang / hapus centang semua barang ("Select All")
function aturSemuaDipilih(nilai) {
  const keranjang = ambilKeranjang();
  keranjang.forEach(function (item) { item.dipilih = nilai; });
  simpanKeranjang(keranjang);
}

// Hapus satu barang dari keranjang
function hapusDariKeranjang(id) {
  const keranjang = ambilKeranjang().filter(function (item) { return item.id !== id; });
  simpanKeranjang(keranjang);
}

// Dipakai setelah pesanan dibuat: buang barang yang sudah dibeli dari keranjang
function hapusItemSetelahDibeli(daftarId) {
  const keranjang = ambilKeranjang().filter(function (item) {
    return !daftarId.includes(item.id);
  });
  simpanKeranjang(keranjang);
}


// ============ 4. Angka kecil di menu Cart ============
function perbaruiBadge() {
  const semuaBadge = document.querySelectorAll('.badge-keranjang');
  if (semuaBadge.length === 0) return;   // halaman ini tidak punya badge

  const total = ambilKeranjang().reduce(function (jumlah, item) {
    return jumlah + item.jumlah;
  }, 0);

  semuaBadge.forEach(function (badge) {
    badge.textContent = total;
    badge.classList.toggle('d-none', total === 0);   // sembunyikan jika kosong
  });
}


// ============ 5. Notifikasi (Toast Bootstrap) ============
// Dibuat otomatis lewat JavaScript, jadi tidak perlu menulis HTML toast di tiap halaman.
function tampilkanNotifikasi(pesan, berhasil) {
  let wadah = document.getElementById('wadahToast');
  if (!wadah) {
    wadah = document.createElement('div');
    wadah.id = 'wadahToast';
    wadah.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    document.body.appendChild(wadah);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <div class="toast-header">
      <i class="bi ${berhasil ? 'bi-cart-check-fill text-primary' : 'bi-exclamation-triangle-fill text-danger'} me-2"></i>
      <strong class="me-auto">Keranjang</strong>
      <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Tutup"></button>
    </div>
    <div class="toast-body">
      ${pesan}
      ${berhasil ? '<a href="keranjang.html" class="fw-semibold">Lihat keranjang</a>' : ''}
    </div>`;
  wadah.appendChild(toast);

  toast.addEventListener('hidden.bs.toast', function () { toast.remove(); });
  new bootstrap.Toast(toast, { delay: 3500 }).show();
}

// Tombol "Tambah ke keranjang" di halaman mana pun:
// cukup beri atribut  data-tambah-keranjang="ID-PRODUK"  pada tombolnya.
document.addEventListener('click', function (event) {
  const tombol = event.target.closest('[data-tambah-keranjang]');
  if (!tombol) return;

  event.preventDefault();
  const berhasil = tambahKeKeranjang(tombol.dataset.tambahKeranjang, 1);
  tampilkanNotifikasi(
    berhasil ? 'Produk ditambahkan ke keranjang.'
             : 'Gagal menyimpan. Buka situs lewat server lokal (mis. Live Server di VS Code).',
    berhasil
  );
});

perbaruiBadge();