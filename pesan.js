/* Tokoku - membuat pesan salah mudah dipahami: menunjuk kolomnya dan memberi cara memperbaiki.
   Hanya mengubah tampilan pesan dari script.js, tidak mengubah proses login. */
(function () {
  'use strict';
  var card = document.getElementById('authCard');
  if (!card) return;
  /* [pola pesan, kolom yang ditandai, judul, cara memperbaiki] */
  var ATURAN = [
    [/email atau password salah/i, ['email', 'sandi'], 'Email atau password tidak cocok', 'Periksa ejaan email, lalu ketik ulang password (perhatikan huruf besar/kecil). Kalau dulu daftar pakai Google, tekan tombol Google.'],
    [/^password salah/i, ['sandi'], 'Password salah', 'Ketik ulang pelan-pelan, atau tekan "Lupa password?".'],
    [/email belum diisi/i, ['email'], 'Email masih kosong', 'Isi kolom Email, contoh: nama@gmail.com.'],
    [/format email/i, ['email'], 'Penulisan email salah', 'Harus ada tanda @ dan titik, tanpa spasi. Contoh: nama@gmail.com.'],
    [/email ini belum terdaftar/i, ['email'], 'Email belum terdaftar', 'Tekan tab "Daftar" untuk membuat akun.'],
    [/email ini sudah terdaftar/i, ['email'], 'Email sudah terdaftar', 'Tekan tab "Masuk", atau pakai "Lupa password?".'],
    [/nama toko/i, ['toko'], 'Nama toko belum benar', null],
    [/nama/i, ['nama'], 'Nama belum benar', null],
    [/tidak sama|ulangi/i, ['sandi2'], 'Ulangan password berbeda', 'Ketik password yang sama persis di kedua kolom.'],
    [/password belum diisi/i, ['sandi'], 'Password masih kosong', null],
    [/password/i, ['sandi'], 'Password belum sesuai', null],
    [/koneksi|internet|server tidak|waktu habis/i, [], 'Internet bermasalah', null],
    [/popup/i, [], 'Jendela Google tidak selesai', null],
    [/firebase|firestore/i, [], 'Pengaturan server belum lengkap', null]
  ];
  function kolom(jenis) {
    var semua = Array.prototype.slice.call(card.querySelectorAll('.fld')).filter(function (f) { return f.querySelector('input:not([type=checkbox])'); });
    var label = function (f) { return ((f.querySelector('span') || f).textContent || '').toLowerCase(); };
    var cocok = {
      email: function (f) { return /email/.test(label(f)); },
      sandi: function (f) { return /password/.test(label(f)) && !/ulangi/.test(label(f)); },
      sandi2: function (f) { return /ulangi/.test(label(f)); },
      toko: function (f) { return /toko/.test(label(f)); },
      nama: function (f) { return /nama/.test(label(f)) && !/toko/.test(label(f)); }
    }[jenis];
    return semua.filter(cocok)[0];
  }
  function bersihkan(f) { f.classList.remove('salah'); var k = f.querySelector('.ket'); if (k) k.remove(); }
  var sibuk = false;
  function rapikan() {
    var box = document.getElementById('authMsg');
    if (!box || box.querySelector('b') || box.classList.contains('ok')) return;
    var teks = box.textContent.trim();
    Array.prototype.forEach.call(card.querySelectorAll('.fld.salah'), bersihkan);
    if (!teks) { box.classList.remove('pesan'); return; }
    var a = ATURAN.filter(function (r) { return r[0].test(teks); })[0] || [null, [], 'Belum berhasil', null];
    var pertama = null;
    a[1].forEach(function (j, i) {
      var f = kolom(j); if (!f) return;
      f.classList.add('salah');
      var k = document.createElement('small'); k.className = 'ket';
      k.textContent = a[1].length > 1 ? (j === 'email' ? 'Cek email ini' : 'Cek password ini') : 'Kesalahan ada di kolom ini';
      f.appendChild(k);
      if (!i) pertama = f;
    });
    sibuk = true;
    box.classList.add('pesan'); box.setAttribute('role', 'alert');
    box.innerHTML = '<i aria-hidden="true">!</i><div><b></b><span></span></div>';
    box.querySelector('b').textContent = a[2];
    box.querySelector('span').textContent = a[3] || teks.replace(/^Gagal:\s*/i, '');
    sibuk = false;
    if (pertama) { var inp = pertama.querySelector('input'); if (inp) inp.focus(); }
  }
  new MutationObserver(function () { if (!sibuk) rapikan(); }).observe(card, { childList: true, subtree: true });
  card.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('.fld'); if (f) bersihkan(f); });
  /* efek riak halus saat tombol ditekan */
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.btn');
    if (!b || b.disabled || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2, s = document.createElement('span');
    s.className = 'ripple'; s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(function () { s.remove(); }, 600);
  });
})();
