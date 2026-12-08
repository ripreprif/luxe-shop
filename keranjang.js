// Luxe Shop - fungsi bersama untuk semua halaman (keranjang, format rupiah, gambar, notifikasi)
// Wajib dimuat SETELAH data-produk.js
//
// Keranjang disimpan di localStorage browser dengan bentuk seperti ini:
//   [ { id: 'macbook-air-m2', jumlah: 2, dipilih: true }, ... ]
// Hanya id, jumlah, & status dipilih yang disimpan. Nama, harga, dan foto selalu diambil dari data-produk.js.

const KUNCI_KERANJANG = 'keranjang';


// ============ 1. Fungsi bantu ============

// Amankan teks sebelum dimasukkan ke template HTML untuk mencegah XSS
function teksAman(nilai) {
  return String(nilai == null ? '' : nilai)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Ubah angka jadi tulisan rupiah, contoh: 15990000 -> "Rp 15.990.000"
function formatRupiah(angka) {
  const nominal = Number(angka) || 0;
  return 'Rp ' + nominal.toLocaleString('id-ID');
}

// Cari data produk berdasarkan id
function cariProduk(id) {
  return daftarProduk.find(function (p) { return p.id === id; });
}

// Foto jika ada, kalau tidak ada pakai ikon Bootstrap Icons
function buatGambar(produk) {
  if (produk.gambar) {
    return '<img src="' + teksAman(produk.gambar) + '" alt="' + teksAman(produk.nama) + '" loading="lazy">';
  }
  return '<i class="bi ' + teksAman(produk.ikon || 'bi-box-seam') + '" aria-hidden="true"></i>';
}

// Kartu produk seragam (dipakai di beranda, rekomendasi keranjang, dan produk lainnya)
function buatKartuProduk(produk) {
  const badgeDiskon = produk.diskon > 0
    ? '<span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">' + teksAman(produk.diskon) + '% OFF</span>'
    : '';
  const hargaCoret = produk.diskon > 0 && produk.hargaCoret > 0
    ? '<span class="text-decoration-line-through text-secondary small">' + formatRupiah(produk.hargaCoret) + '</span>'
    : '';

  return (
    '<div class="col-6 col-md-4 col-lg-3">' +
      '<article class="bg-white border rounded-4 kartu-produk p-2 p-sm-3 h-100 position-relative d-flex flex-column">' +
        '<a href="produk.html?id=' + encodeURIComponent(produk.id) + '" class="stretched-link" aria-label="' + teksAman(produk.nama) + '"></a>' +
        '<div class="gambar-produk sedang mb-2 mb-sm-3">' + buatGambar(produk) + '</div>' +
        '<div class="d-flex flex-wrap align-items-center gap-1 mb-1">' +
          badgeDiskon +
          (produk.kategori ? '<span class="badge text-bg-light border text-secondary fw-normal">' + teksAman(produk.kategori) + '</span>' : '') +
        '</div>' +
        '<h3 class="fs-6 fw-medium mb-1 judul-produk-kartu">' + teksAman(produk.nama) + '</h3>' +
        '<p class="text-secondary small mb-2">' +
          '<i class="bi bi-star-fill text-warning" aria-hidden="true"></i> ' + teksAman(produk.rating) +
          ' <span aria-hidden="true">·</span> ' + teksAman(produk.terjual) + ' terjual' +
        '</p>' +
        '<div class="mt-auto pt-1">' +
          '<div class="d-flex flex-wrap align-items-baseline gap-1 mb-2">' +
            '<strong class="text-primary fs-6">' + formatRupiah(produk.harga) + '</strong>' +
            hargaCoret +
          '</div>' +
          '<button type="button" class="btn btn-outline-primary btn-sm w-100 position-relative z-2" data-tambah-keranjang="' + teksAman(produk.id) + '">' +
            '<i class="bi bi-cart-plus" aria-hidden="true"></i> Keranjang' +
          '</button>' +
        '</div>' +
      '</article>' +
    '</div>'
  );
}


// ============ 2. Baca & simpan keranjang ============

function ambilKeranjang() {
  try {
    const mentah = JSON.parse(localStorage.getItem(KUNCI_KERANJANG));
    if (!Array.isArray(mentah)) return [];

    return mentah.reduce(function (daftarValid, item) {
      if (!item || typeof item.id !== 'string') return daftarValid;
      const produk = cariProduk(item.id);
      if (!produk || produk.stok < 1) return daftarValid;

      const jumlahAngka = parseInt(item.jumlah, 10);
      if (!Number.isFinite(jumlahAngka) || jumlahAngka < 1) return daftarValid;

      const sudahAda = daftarValid.find(function (x) { return x.id === item.id; });
      if (sudahAda) {
        sudahAda.jumlah = Math.min(sudahAda.jumlah + jumlahAngka, produk.stok);
      } else {
        daftarValid.push({
          id: item.id,
          jumlah: Math.min(jumlahAngka, produk.stok),
          dipilih: item.dipilih !== false
        });
      }
      return daftarValid;
    }, []);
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
  window.dispatchEvent(new CustomEvent('keranjang:berubah'));
  return true;
}


// ============ 3. Aksi keranjang ============

// Tambah produk. Jika sudah ada di keranjang, jumlahnya ditambah (maksimal sebanyak stok).
function tambahKeKeranjang(id, jumlah) {
  const produk = cariProduk(id);
  if (!produk) return false;
  const tambahan = Math.max(1, parseInt(jumlah, 10) || 1);

  const keranjang = ambilKeranjang();
  const sudahAda  = keranjang.find(function (item) { return item.id === id; });

  if (sudahAda) {
    const jumlahBaru = Math.min(sudahAda.jumlah + tambahan, produk.stok);
    if (jumlahBaru === sudahAda.jumlah) return 'penuh';
    sudahAda.jumlah = jumlahBaru;
  } else {
    if (produk.stok < 1) return 'penuh';
    keranjang.push({ id: id, jumlah: Math.min(tambahan, produk.stok), dipilih: true });
  }
  return simpanKeranjang(keranjang);
}

// Kurangi / tambah jumlah (minimal 1, maksimal stok)
function ubahJumlah(id, selisih) {
  const produk    = cariProduk(id);
  const keranjang = ambilKeranjang();
  const item      = keranjang.find(function (i) { return i.id === id; });
  if (!item || !produk) return false;

  const jumlahBaru = Math.max(1, Math.min(item.jumlah + selisih, produk.stok));
  if (jumlahBaru === item.jumlah) {
    return selisih > 0 ? 'penuh' : 'minimum';
  }

  item.jumlah = jumlahBaru;
  return simpanKeranjang(keranjang);
}

// Centang / hapus centang satu barang
function aturDipilih(id, nilai) {
  const keranjang = ambilKeranjang();
  const item      = keranjang.find(function (i) { return i.id === id; });
  if (!item) return;

  item.dipilih = Boolean(nilai);
  simpanKeranjang(keranjang);
}

// Centang / hapus centang semua barang ("Select All")
function aturSemuaDipilih(nilai) {
  const keranjang = ambilKeranjang();
  keranjang.forEach(function (item) { item.dipilih = Boolean(nilai); });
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


// ============ 4. Notifikasi pesanan (dibaca navbar) ============
function ambilNotifikasi() {
  try {
    const data = JSON.parse(localStorage.getItem('notifikasi'));
    return Array.isArray(data) ? data.filter(function (n) { return n && typeof n.pesan === 'string'; }) : [];
  } catch (error) {
    return [];
  }
}

function tambahNotifikasi(pesan) {
  const daftar = ambilNotifikasi();
  daftar.unshift({ pesan: String(pesan), waktu: new Date().toISOString() });
  try {
    localStorage.setItem('notifikasi', JSON.stringify(daftar.slice(0, 8)));
  } catch (error) {
    return false;
  }
  if (typeof renderNotifikasi === 'function') renderNotifikasi();
  return true;
}

function hapusSemuaNotifikasi() {
  try {
    localStorage.removeItem('notifikasi');
  } catch (error) {
    return false;
  }
  if (typeof renderNotifikasi === 'function') renderNotifikasi();
  return true;
}


// ============ 5. Angka kecil di menu Cart ============
function perbaruiBadge() {
  const semuaBadge = document.querySelectorAll('.badge-keranjang');
  if (semuaBadge.length === 0) return;

  const total = ambilKeranjang().reduce(function (jumlah, item) {
    return jumlah + item.jumlah;
  }, 0);

  semuaBadge.forEach(function (badge) {
    badge.textContent = total;
    badge.classList.toggle('d-none', total === 0);
  });
}


// ============ 6. Notifikasi (Toast Bootstrap) ============
// Dibuat otomatis lewat JavaScript, jadi tidak perlu menulis HTML toast di tiap halaman.
function tampilkanNotifikasi(pesan, berhasil, opsi) {
  const pengaturan = opsi || {};
  const judul = pengaturan.judul || 'Luxe Shop';
  const diHalamanKeranjang = /(?:^|\/)keranjang\.html$/i.test(window.location.pathname);
  const tampilTautan = Boolean(pengaturan.tautanKeranjang && berhasil && !diHalamanKeranjang);
  const ikon = berhasil
    ? (pengaturan.tautanKeranjang ? 'bi-cart-check-fill text-primary' : 'bi-check-circle-fill text-success')
    : 'bi-exclamation-triangle-fill text-danger';

  let wadah = document.getElementById('wadahToast');
  if (!wadah) {
    wadah = document.createElement('div');
    wadah.id = 'wadahToast';
    wadah.className = 'toast-container position-fixed bottom-0 end-0 p-3 z-3';
    document.body.appendChild(wadah);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML =
    '<div class="toast-header">' +
      '<i class="bi ' + ikon + ' me-2" aria-hidden="true"></i>' +
      '<strong class="me-auto">' + teksAman(judul) + '</strong>' +
      '<button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Tutup"></button>' +
    '</div>' +
    '<div class="toast-body">' +
      teksAman(pesan) +
      (tampilTautan ? ' <a href="keranjang.html" class="fw-semibold ms-1">Lihat keranjang</a>' : '') +
    '</div>';
  wadah.appendChild(toast);

  toast.addEventListener('hidden.bs.toast', function () { toast.remove(); });
  new bootstrap.Toast(toast, { delay: 3500 }).show();
}

// Tombol "Tambah ke keranjang" di halaman mana pun:
// cukup beri atribut data-tambah-keranjang="ID-PRODUK" pada tombolnya.
document.addEventListener('click', function (event) {
  const tombol = event.target.closest('[data-tambah-keranjang]');
  if (!tombol) return;

  event.preventDefault();
  const hasil = tambahKeKeranjang(tombol.dataset.tambahKeranjang, 1);
  if (hasil === 'penuh') {
    tampilkanNotifikasi('Jumlah di keranjang sudah mencapai batas stok.', false, { judul: 'Keranjang' });
  } else if (hasil) {
    tampilkanNotifikasi('Produk ditambahkan ke keranjang.', true, { judul: 'Keranjang', tautanKeranjang: true });
  } else {
    tampilkanNotifikasi('Gagal menyimpan. Penyimpanan browser ditolak.', false, { judul: 'Keranjang' });
  }
});

perbaruiBadge();
