// Luxe Shop - pencarian, alamat pengiriman, dan notifikasi navbar
// Dimuat setelah keranjang.js di seluruh halaman.

var ALAMAT_AWAL = {
  nama: 'Didin',
  telepon: '081234567890',
  alamat: '4140 Parker Rd. Allentown, New Mexico 31134'
};

function ambilAlamat() {
  try {
    var data = JSON.parse(localStorage.getItem('alamatPengiriman'));
    if (data && typeof data.nama === 'string' && typeof data.telepon === 'string' && typeof data.alamat === 'string') {
      return data;
    }
  } catch (error) {
    // data rusak -> pakai alamat awal
  }
  return {
    nama: ALAMAT_AWAL.nama,
    telepon: ALAMAT_AWAL.telepon,
    alamat: ALAMAT_AWAL.alamat
  };
}

function teleponValidNilai(telepon) {
  var digit = String(telepon || '').replace(/\D/g, '');
  return digit.length >= 8 && digit.length <= 15;
}

function alamatValid(alamat) {
  if (!alamat) return false;
  return String(alamat.nama || '').trim().length >= 2
    && teleponValidNilai(alamat.telepon)
    && String(alamat.alamat || '').trim().length >= 10;
}

function tampilkanAlamat() {
  var alamat = ambilAlamat();
  document.querySelectorAll('[data-alamat]').forEach(function (el) {
    var bagian = el.getAttribute('data-alamat');
    if (bagian === 'ringkas') {
      el.textContent = alamat.nama + ' · ' + alamat.alamat;
    } else if (Object.prototype.hasOwnProperty.call(alamat, bagian)) {
      el.textContent = alamat[bagian];
    }
  });
}

function simpanAlamat(alamat) {
  localStorage.setItem('alamatPengiriman', JSON.stringify(alamat));
  tampilkanAlamat();
}

function renderNotifikasi() {
  var menu = document.getElementById('menuNotifikasi');
  var daftar = ambilNotifikasi();

  document.querySelectorAll('.badge-notifikasi').forEach(function (badge) {
    badge.textContent = String(daftar.length);
    badge.classList.toggle('d-none', daftar.length === 0);
  });

  if (!menu) return;

  if (daftar.length === 0) {
    menu.innerHTML = '<li><span class="dropdown-item-text text-secondary small">Belum ada notifikasi.</span></li>';
    return;
  }

  var header =
    '<li class="d-flex align-items-center justify-content-between px-3 py-1">' +
      '<span class="dropdown-header p-0">Notifikasi</span>' +
      '<button type="button" class="btn btn-link btn-sm p-0 text-decoration-none" data-hapus-notifikasi>Bersihkan</button>' +
    '</li>' +
    '<li><hr class="dropdown-divider my-1"></li>';

  var baris = daftar.map(function (item) {
    return '<li><span class="dropdown-item-text small text-wrap py-2">' + teksAman(item.pesan) + '</span></li>';
  }).join('');

  menu.innerHTML = header + baris;
}

document.addEventListener('click', function (event) {
  var tombolHapus = event.target.closest('[data-hapus-notifikasi]');
  if (!tombolHapus) return;
  event.preventDefault();
  event.stopPropagation();
  hapusSemuaNotifikasi();
});

function siapkanPencarian() {
  var form = document.getElementById('formCari');
  if (!form) return;

  var inputCari = form.querySelector('input[name="q"]');
  if (!inputCari) return;

  function aturStatusValidasi(tidakValid) {
    inputCari.classList.toggle('is-invalid', tidakValid);
    inputCari.setAttribute('aria-invalid', tidakValid ? 'true' : 'false');
    if (tidakValid) {
      inputCari.setAttribute('aria-describedby', 'bantuanCari');
    } else {
      inputCari.removeAttribute('aria-describedby');
    }
  }

  aturStatusValidasi(false);

  form.addEventListener('submit', function (event) {
    var nilai = inputCari.value.trim();
    inputCari.value = nilai;

    if (nilai.length < 2) {
      event.preventDefault();
      aturStatusValidasi(true);
      inputCari.focus();
      return;
    }
    aturStatusValidasi(false);
  });

  inputCari.addEventListener('input', function () {
    if (inputCari.classList.contains('is-invalid') && inputCari.value.trim().length >= 2) {
      aturStatusValidasi(false);
    }
  });
}

function siapkanModalAlamat() {
  if (!document.getElementById('modalAlamat')) {
    var bungkus = document.createElement('div');
    bungkus.innerHTML =
      '<div class="modal fade" id="modalAlamat" tabindex="-1" aria-labelledby="judulModalAlamat" aria-hidden="true">' +
        '<div class="modal-dialog modal-dialog-centered">' +
          '<form class="modal-content" id="formAlamat" novalidate>' +
            '<div class="modal-header">' +
              '<h2 class="modal-title h5" id="judulModalAlamat">Alamat pengiriman</h2>' +
              '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button>' +
            '</div>' +
            '<div class="modal-body">' +
              '<div class="mb-3">' +
                '<label class="form-label" for="inputNama">Nama penerima</label>' +
                '<input type="text" class="form-control" id="inputNama" name="nama" required minlength="2" maxlength="60" autocomplete="name" enterkeyhint="next">' +
                '<div class="invalid-feedback">Nama penerima minimal 2 karakter.</div>' +
              '</div>' +
              '<div class="mb-3">' +
                '<label class="form-label" for="inputTelepon">Nomor telepon</label>' +
                '<input type="tel" class="form-control" id="inputTelepon" name="telepon" required inputmode="tel" minlength="8" maxlength="16" autocomplete="tel" enterkeyhint="next">' +
                '<div class="invalid-feedback">Masukkan 8–15 digit nomor telepon yang aktif.</div>' +
              '</div>' +
              '<div class="mb-0">' +
                '<label class="form-label" for="inputAlamat">Alamat lengkap</label>' +
                '<textarea class="form-control" id="inputAlamat" name="alamat" rows="3" required minlength="10" maxlength="200" autocomplete="street-address"></textarea>' +
                '<div class="invalid-feedback">Alamat lengkap minimal 10 karakter.</div>' +
              '</div>' +
            '</div>' +
            '<div class="modal-footer">' +
              '<button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>' +
              '<button type="submit" class="btn btn-primary">Simpan alamat</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bungkus.firstElementChild);
  }

  var form = document.getElementById('formAlamat');
  var modalEl = document.getElementById('modalAlamat');

  function perbaruiValiditasTelepon() {
    var ok = teleponValidNilai(form.telepon.value);
    form.telepon.setCustomValidity(ok ? '' : 'Nomor telepon tidak valid');
  }

  function isiForm() {
    var alamat = ambilAlamat();
    form.nama.value = alamat.nama;
    form.telepon.value = alamat.telepon;
    form.alamat.value = alamat.alamat;
    form.telepon.setCustomValidity('');
    form.classList.remove('was-validated');
    form.querySelectorAll('input, textarea').forEach(function (el) {
      el.classList.remove('is-invalid');
      el.setAttribute('aria-invalid', 'false');
    });
  }

  window.bukaModalAlamat = function () {
    isiForm();
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  };

  document.querySelectorAll('[data-buka-alamat]').forEach(function (tombol) {
    tombol.addEventListener('click', function (event) {
      event.preventDefault();
      window.bukaModalAlamat();
    });
  });

  form.telepon.addEventListener('input', function () {
    if (form.classList.contains('was-validated')) {
      perbaruiValiditasTelepon();
      form.telepon.setAttribute('aria-invalid', form.telepon.validity.valid ? 'false' : 'true');
    } else {
      form.telepon.setCustomValidity('');
    }
  });

  [form.nama, form.alamat].forEach(function (kolom) {
    kolom.addEventListener('input', function () {
      if (form.classList.contains('was-validated')) {
        kolom.setAttribute('aria-invalid', kolom.validity.valid ? 'false' : 'true');
      }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var alamat = {
      nama: form.nama.value.trim(),
      telepon: form.telepon.value.trim(),
      alamat: form.alamat.value.trim()
    };
    form.nama.value = alamat.nama;
    form.telepon.value = alamat.telepon;
    form.alamat.value = alamat.alamat;

    perbaruiValiditasTelepon();

    if (!form.checkValidity() || !alamatValid(alamat)) {
      form.classList.add('was-validated');
      [form.nama, form.telepon, form.alamat].forEach(function (kolom) {
        kolom.setAttribute('aria-invalid', kolom.validity.valid ? 'false' : 'true');
      });
      var kolomTidakValid = form.querySelector(':invalid');
      if (kolomTidakValid) kolomTidakValid.focus();
      return;
    }

    try {
      simpanAlamat(alamat);
    } catch (error) {
      tampilkanNotifikasi('Alamat gagal disimpan di browser ini.', false);
      return;
    }

    bootstrap.Modal.getOrCreateInstance(modalEl).hide();
    tampilkanNotifikasi('Alamat pengiriman diperbarui.', true);
  });
}

tampilkanAlamat();
renderNotifikasi();
siapkanPencarian();
siapkanModalAlamat();
