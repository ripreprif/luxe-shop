// Luxe Shop - beranda: katalog, kategori, dan hasil pencarian
// Alamat yang didukung: index.html?q=kata  dan  index.html?kategori=Nama

function kartuProduk(produk) {
  var diskon = produk.diskon > 0
    ? '<span class="badge bg-primary-subtle text-primary mb-2">' + teksAman(produk.diskon) + '% OFF</span>'
    : '';

  return ''
    + '<div class="col-6 col-lg-3">'
    +   '<div class="bg-white border rounded-4 kartu-produk p-3 h-100 position-relative">'
    +     '<a href="produk.html?id=' + encodeURIComponent(produk.id) + '" class="stretched-link" aria-label="' + teksAman(produk.nama) + '"></a>'
    +     '<div class="gambar-produk sedang mb-3">' + buatGambar(produk) + '</div>'
    +     diskon
    +     '<p class="mb-1 small">' + teksAman(produk.nama) + '</p>'
    +     '<strong class="d-block mb-2">' + formatRupiah(produk.harga) + '</strong>'
    +     '<button type="button" class="btn btn-outline-primary btn-sm w-100 position-relative z-2" data-tambah-keranjang="' + teksAman(produk.id) + '">'
    +       '<i class="bi bi-cart-plus" aria-hidden="true"></i> Keranjang'
    +     '</button>'
    +   '</div>'
    + '</div>';
}

function produkCocok(produk, kata) {
  var teks = (produk.nama + ' ' + produk.ringkasan + ' ' + (produk.kategori || '')).toLowerCase();
  return teks.indexOf(kata) !== -1;
}

function renderDaftar(wadah, daftar) {
  wadah.innerHTML = daftar.map(kartuProduk).join('');
}

var daftarSemua = document.getElementById('daftarSemua');
if (daftarSemua) {
  renderDaftar(daftarSemua, daftarProduk);
}

var parameter = new URLSearchParams(window.location.search);
var kataKunci = (parameter.get('q') || '').trim();
var kategori = (parameter.get('kategori') || '').trim();
var bagianHasil = document.getElementById('hasilPencarian');
var daftarHasil = document.getElementById('daftarHasil');
var hasilKosong = document.getElementById('hasilKosong');
var judulHasil = document.getElementById('judulHasil');

document.querySelectorAll('a.kategori-tautan').forEach(function (tautan) {
  var url = new URL(tautan.href, window.location.href);
  var aktif = url.searchParams.get('kategori') === kategori && kategori !== '';
  tautan.classList.toggle('text-primary', aktif);
  tautan.classList.toggle('fw-semibold', aktif);
  if (aktif) {
    tautan.setAttribute('aria-current', 'page');
  } else {
    tautan.removeAttribute('aria-current');
  }
});

if (bagianHasil && (kataKunci || kategori)) {
  var hasil = daftarProduk.filter(function (produk) {
    var lolosKategori = !kategori || produk.kategori === kategori;
    var lolosKata = !kataKunci || produkCocok(produk, kataKunci.toLowerCase());
    return lolosKategori && lolosKata;
  });

  bagianHasil.classList.remove('d-none');
  if (kategori && kataKunci) {
    judulHasil.textContent = 'Hasil "' + kataKunci + '" di ' + kategori;
  } else if (kategori) {
    judulHasil.textContent = 'Kategori ' + kategori;
  } else {
    judulHasil.textContent = 'Hasil untuk "' + kataKunci + '"';
  }

  if (hasil.length === 0) {
    daftarHasil.innerHTML = '';
    hasilKosong.classList.remove('d-none');
  } else {
    hasilKosong.classList.add('d-none');
    renderDaftar(daftarHasil, hasil);
  }

  bagianHasil.scrollIntoView();
}

var inputCariBeranda = document.querySelector('#formCari input[name="q"]');
if (inputCariBeranda && kataKunci) inputCariBeranda.value = kataKunci;
