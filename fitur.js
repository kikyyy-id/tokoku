/* TOKOKU — fitur tambahan: Asisten, Notifikasi, Panduan, Kasir Cepat, Bantuan,
   Atur Dashboard, Insight. Semua angka dibaca dari data toko yang sedang tersinkron
   (Firestore); tidak ada data contoh dan tidak ada koleksi/database baru.
   Pilihan tampilan (mis. susunan dashboard) disimpan di perangkat ini saja. */
(function () {
'use strict';
var K = window.TK;
if (!K) return;
var S = K.S, D = K.D, $ = K.$, $$ = K.$$, esc = K.esc, rp = K.rp, fmt = K.fmt, sum = K.sum, ico = K.ico;
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var owner = function () { return K.isOwner(); };
function simpan(k, v) { try { localStorage.setItem('tokoku:' + k + ':' + (S.user ? S.user.email : ''), JSON.stringify(v)); } catch (e) { } }
function baca(k, def) { try { var v = JSON.parse(localStorage.getItem('tokoku:' + k + ':' + (S.user ? S.user.email : ''))); return v === null ? def : v; } catch (e) { return def; } }
function aktif() { return D().barang.filter(function (b) { return !b.arsip; }); }
function notaSah() { return D().nota.filter(function (n) { return !n.batal && (owner() || n.kasirId === S.user.id); }); }
function calc(a, b) { return K.calc(K.startOf(a), K.endOf(b)); }
function kosong(t) { return K.emptyBox('clock', t); }
function kepala(judul, sub, aksi) { return '<div class="ph"><div><h1>' + judul + '</h1><div class="gr">' + sub + '</div></div>' + (aksi ? '<div class="acts">' + aksi + '</div>' : '') + '</div>'; }

/* ---------- menu ---------- */
function tambahMenu(sesudah, item, grup, ikon) {
  var i = K.NAV.map(function (n) { return n.id; }).indexOf(sesudah);
  K.NAV.splice(i + 1, 0, item); K.NAVGRP[item.id] = grup; K.NAVICON[item.id] = ikon;
}
var DUA = ['pemilik', 'kasir'];
tambahMenu('kasir', { id: 'asisten', t: 'Asisten', r: DUA }, 'Utama', 'chat');
tambahMenu('laporan', { id: 'insight', t: 'Insight', r: ['pemilik'] }, 'Keuangan', 'bulb');
tambahMenu('pengaturan', { id: 'bantuan', t: 'Bantuan', r: DUA }, 'Toko', 'help');
K.NAV.push({ id: 'notif', t: 'Notifikasi', r: DUA, hub: true });
K.BN.forEach(function (b) {
  if (b.id === 'dashboard') b.g.push('asisten', 'notif');
  if (b.id === 'keuangan') b.g.push('insight');
  if (b.id === 'profil') b.g.push('bantuan');
});

/* =====================================================================
   1. BUSINESS INSIGHTS
   ===================================================================== */
function laju(hari) {   /* rata-rata terjual per hari (satuan dasar) */
  var tk = K.today(), dari = K.addDays(tk, -(hari - 1)), r = calc(dari, tk), out = {};
  var awal = D().nota.length ? Math.min.apply(null, D().nota.map(function (n) { return n.t; })) : Date.now();
  var umur = Math.max(1, Math.min(hari, Math.floor((K.endOf(tk) - awal) / 86400000) + 1));
  Object.keys(r.items).forEach(function (id) { out[id] = r.items[id].qty / umur; });
  return out;
}
function segeraHabis() {
  var v = laju(14), st = K.stok();
  return aktif().filter(function (b) { return v[b.id] > 0; }).map(function (b) { return { b: b, sisa: st[b.id].sisa, hari: Math.max(0, Math.floor(st[b.id].sisa / v[b.id])), perHari: v[b.id] }; })
    .filter(function (x) { return x.hari <= 7; }).sort(function (a, b) { return a.hari - b.hari; });
}
function tidakLaku(hari) {
  var tk = K.today(), r = calc(K.addDays(tk, -(hari - 1)), tk), st = K.stok();
  return aktif().filter(function (b) { return st[b.id].sisa > 0 && !r.items[b.id]; }).map(function (b) { return { b: b, sisa: st[b.id].sisa, nilai: st[b.id].sisa * b.modal }; })
    .sort(function (a, b) { return b.nilai - a.nilai; });
}
function periode() {   /* bulan ini dibanding bulan lalu pada rentang tanggal yang sama */
  var tk = K.today(), a = tk.split('-'), awal = tk.slice(0, 8) + '01';
  var lalu = new Date(+a[0], +a[1] - 2, 1), akhir = new Date(+a[0], +a[1] - 1, 0).getDate();
  var l0 = K.dkey(lalu.getTime()), l1 = l0.slice(0, 8) + ('0' + Math.min(+a[2], akhir)).slice(-2);
  var biaya = sum(D().biaya.filter(function (e) { return e.tgl >= awal && e.tgl <= tk; }), function (e) { return e.jml; });
  return { ini: calc(awal, tk), lalu: calc(l0, l1), biaya: biaya };
}
function banding(a, b) {
  if (!b) return '<span class="mut">belum ada pembanding</span>';
  var p = Math.round((a - b) / Math.abs(b) * 100);
  return '<span class="tren ' + (p >= 0 ? 'naik' : 'turun') + '">' + (p >= 0 ? 'naik ' : 'turun ') + Math.abs(p) + '%</span> <span class="mut">dari bulan lalu</span>';
}
function ramai() {
  var tk = K.today(), r = calc(K.addDays(tk, -29), tk), jam = {}, hr = {};
  r.notas.forEach(function (n) { var d = new Date(n.t); jam[d.getHours()] = (jam[d.getHours()] || 0) + 1; hr[d.getDay()] = (hr[d.getDay()] || 0) + 1; });
  var top = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; })[0]; };
  return { n: r.trx, jam: top(jam), hari: top(hr) };
}
function daftar(judul, rows, hampa, tautan) {
  return '<div class="card fill"><div class="chd"><h2>' + judul + '</h2>' + (tautan || '') + '</div>' + (rows.length ? '<ul class="rows">' + rows.join('') + '</ul>' : kosong(hampa)) + '</div>';
}
function baris(a, b, c) { return '<li><span><b>' + a + '</b><small>' + b + '</small></span><em>' + c + '</em></li>'; }
function kartu(l, v, s) { return '<div class="stat"><div class="sb"><div class="l">' + l + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div></div>'; }
K.VIEWS.insight = {
  html: function () {
    var p = periode(), j = ramai(), bersih = p.ini.laba - p.biaya;
    var h = kepala('Insight Bisnis', 'Dihitung dari transaksi, stok, dan pengeluaran toko kamu', '<a class="btn" href="#laporan">Lihat laporan</a>');
    h += '<div class="cards">' +
      kartu('Penjualan bulan ini', rp(p.ini.pemasukan), banding(p.ini.pemasukan, p.lalu.pemasukan)) +
      kartu('Laba kotor', rp(p.ini.laba), banding(p.ini.laba, p.lalu.laba)) +
      kartu('Laba setelah pengeluaran', rp(bersih), 'Pengeluaran ' + rp(p.biaya)) +
      kartu('Rata-rata per transaksi', rp(p.ini.trx ? p.ini.pemasukan / p.ini.trx : 0), p.ini.trx + ' transaksi bulan ini') + '</div>';
    var saran = [], sh = segeraHabis(), tl = tidakLaku(30);
    if (sh.length) saran.push('Belanja dulu <b>' + esc(sh.slice(0, 3).map(function (x) { return x.b.nama; }).join(', ')) + '</b>. Dengan laju jual sekarang stoknya habis dalam ' + sh[0].hari + ' hari atau lebih sedikit.');
    if (tl.length) saran.push('<b>' + tl.length + ' barang</b> tidak terjual 30 hari, modal tertahan ' + rp(sum(tl, function (x) { return x.nilai; })) + '. Coba promo atau kurangi belanjanya.');
    if (j.n >= 5) saran.push('Toko paling ramai hari <b>' + HARI[j.hari] + '</b> dan sekitar jam <b>' + j.jam + '.00</b> (30 hari terakhir). Siapkan stok dan kembalian sebelum jam itu.');
    var piutang = sum(K.utangList(), function (c) { return c.saldo; });
    if (piutang) saran.push('Masih ada kasbon ' + rp(piutang) + ' yang belum dibayar.');
    if (bersih < 0) saran.push('Bulan ini pengeluaran lebih besar dari laba kotor. Cek menu Pengeluaran.');
    h += '<div class="card"><h2>Yang perlu dikerjakan</h2>' + (saran.length ? '<ul class="saran">' + saran.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' : kosong('Belum cukup data untuk memberi saran. Terus catat penjualan di Kasir.')) + '</div><div class="grid2 dash">';
    h += daftar('Perkiraan segera habis', sh.slice(0, 8).map(function (x) { return baris(esc(x.b.nama), 'terjual ±' + (Math.round(x.perHari * 10) / 10) + ' ' + esc(x.b.satuan) + '/hari', x.sisa <= 0 ? 'Habis' : x.hari + ' hari lagi'); }), 'Tidak ada barang yang akan habis dalam 7 hari', '<a href="#belanja">Belanja</a>');
    h += daftar('Tidak terjual 30 hari', tl.slice(0, 8).map(function (x) { return baris(esc(x.b.nama), 'sisa ' + fmt(x.sisa) + ' ' + esc(x.b.satuan), rp(x.nilai)); }), 'Semua barang berstok sudah pernah terjual');
    var untung = Object.keys(p.ini.items).map(function (k) { var x = p.ini.items[k]; return { n: x.nama, u: x.pendapatan - x.hpp, p: x.pendapatan }; }).sort(function (a, b) { return b.u - a.u; }).slice(0, 8);
    h += daftar('Penyumbang laba bulan ini', untung.map(function (x) { return baris(esc(x.n), 'penjualan ' + rp(x.p), rp(x.u)); }), 'Belum ada penjualan bulan ini');
    return h + '</div>';
  }
};

/* =====================================================================
   2. NOTIFICATION CENTER
   ===================================================================== */
function kejadian() {
  var out = [], batas = Date.now() - 7 * 86400000;
  notaSah().forEach(function (n) { if (n.t >= batas) out.push({ t: n.t, ic: 'receipt', j: 'Transaksi ' + rp(n.total), s: n.no + ' · ' + (n.kasir || ''), saya: n.kasirId === S.user.id }); });
  if (owner()) {
    D().gerak.forEach(function (g) {
      var b = K.barangById(g.barangId);
      if (g.t < batas || !b || g.alasan === 'Penjualan') return;
      out.push({ t: g.t, ic: 'swap', j: (g.jenis === 'masuk' ? 'Stok masuk: ' : 'Stok keluar: ') + b.nama, s: fmt(g.qty) + ' ' + b.satuan + ' · ' + g.alasan + (g.user ? ' · ' + g.user : ''), saya: g.user === S.user.nama });
    });
    D().kas.forEach(function (k) { if (k.t >= batas) out.push({ t: k.t, ic: 'wallet', j: 'Tutup kasir: ' + (k.selisih ? 'selisih ' + rp(k.selisih) : 'uang pas'), s: k.kasir, saya: k.kasirId === S.user.id }); });
  }
  return out.sort(function (a, b) { return b.t - a.t; }).slice(0, 40);
}
var sudahToast = 0, emailToast = '';
function belum() { var t = baca('dibaca', 0); return kejadian().filter(function (e) { return !e.saya && e.t > t; }); }
K.HOOK.head.push(function () {
  var b = $('#bellN'); if (!b || !S.user) return;
  if (S.view === 'notif') simpan('dibacaBaru', Date.now());
  var baru = belum(), n = K.alerts().length + (S.view === 'notif' ? 0 : baru.length);
  b.hidden = !n; b.textContent = n > 99 ? '99+' : n;
  /* pemberitahuan langsung untuk kejadian baru dari pengguna lain */
  if (emailToast !== S.user.email) { emailToast = S.user.email; sudahToast = Date.now(); return; }
  var segar = baru.filter(function (e) { return e.t > sudahToast; });
  if (segar.length) { sudahToast = segar[0].t; K.toast(segar[0].j + ' — ' + segar[0].s, 'ok'); }
});
K.VIEWS.notif = {
  html: function () {
    var a = K.alerts(), ev = kejadian(), t = baca('dibaca', 0);
    var h = kepala('Notifikasi', 'Diperbarui otomatis saat data toko berubah', '<a class="btn" href="#pengaturan">Atur notifikasi perangkat</a>');
    h += '<div class="card"><h2>Perlu tindakan</h2>' + (a.length ? '<div class="al-list">' + a.map(function (x) { return '<a class="al ' + x.lv + '" href="' + x.href + '"><i>' + ico(x.ic) + '</i><span><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span></a>'; }).join('') + '</div>' : K.emptyBox('check', 'Tidak ada yang mendesak')) + '</div>';
    h += '<div class="card"><h2>Kejadian 7 hari terakhir</h2>' + (ev.length ? '<ul class="act-list">' + ev.map(function (e) { return '<li' + (!e.saya && e.t > t ? ' class="baru"' : '') + '><i>' + ico(e.ic) + '</i><span><b>' + esc(e.j) + '</b><small>' + esc(e.s) + ' · ' + K.fdt(e.t) + '</small></span></li>'; }).join('') + '</ul>' : kosong('Belum ada kejadian minggu ini')) + '</div>';
    return h;
  },
  after: function () { var t = Date.now(); setTimeout(function () { simpan('dibaca', t); }, 0); }
};
K.ACT.bell = function () { K.closeModal(); if (S.view === 'notif') return; location.hash = '#notif'; };

/* =====================================================================
   3. ASISTEN (menjawab dari data toko, bukan AI generatif)
   ===================================================================== */
function cariBarang(q) {
  var kata = q.split(/\s+/).filter(function (w) { return w.length > 2 && !/^(stok|harga|berapa|sisa|barang|ada|yang|jual|modal|cek|lihat|apa|masih|tinggal)$/.test(w); });
  if (!kata.length) return [];
  var nilai = aktif().map(function (b) { var n = b.nama.toLowerCase(); return { b: b, s: kata.filter(function (w) { return n.indexOf(w) >= 0; }).length }; }).filter(function (x) { return x.s; });
  var max = Math.max.apply(null, nilai.map(function (x) { return x.s; }).concat([0]));
  return nilai.filter(function (x) { return x.s === max; }).map(function (x) { return x.b; }).slice(0, 5);
}
function rentang(q) {
  var tk = K.today();
  if (/kemarin/.test(q)) return { a: K.addDays(tk, -1), b: K.addDays(tk, -1), n: 'kemarin' };
  if (/minggu|7 hari|pekan/.test(q)) return { a: K.addDays(tk, -6), b: tk, n: '7 hari terakhir' };
  if (/bulan lalu/.test(q)) { var x = tk.split('-'), d0 = new Date(+x[0], +x[1] - 2, 1), d1 = new Date(+x[0], +x[1] - 1, 0); return { a: K.dkey(d0.getTime()), b: K.dkey(d1.getTime()), n: 'bulan lalu' }; }
  if (/bulan/.test(q)) return { a: tk.slice(0, 8) + '01', b: tk, n: 'bulan ini' };
  return { a: tk, b: tk, n: 'hari ini' };
}
function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
function jawab(asli) {
  var q = String(asli).toLowerCase(), st = K.stok(), w = rentang(q);
  var rahasia = 'Data itu hanya bisa dilihat pemilik toko.';
  if (/untung|laba|profit|modal/.test(q)) {
    if (!owner()) return rahasia;
    var r = calc(w.a, w.b), items = cariBarang(q.replace(/untung|laba|profit|modal|hari|ini|bulan|minggu|kemarin|lalu/g, ''));
    if (/modal/.test(q) && items.length) return list(items.map(function (b) { return esc(b.nama) + ': modal ' + rp(b.modal) + ', jual ' + rp(b.jual) + ', untung ' + rp(b.jual - b.modal) + ' per ' + esc(b.satuan); }));
    return 'Laba kotor ' + w.n + ': <b>' + rp(r.laba) + '</b> dari penjualan ' + rp(r.pemasukan) + '.';
  }
  if (/pengeluaran|biaya/.test(q)) {
    if (!owner()) return rahasia;
    var bl = D().biaya.filter(function (e) { return e.tgl >= w.a && e.tgl <= w.b; });
    return 'Pengeluaran ' + w.n + ': <b>' + rp(sum(bl, function (e) { return e.jml; })) + '</b> (' + bl.length + ' catatan).';
  }
  if (/laris|paling (banyak )?(laku|terjual)/.test(q)) {
    var t = calc(w.n === 'hari ini' && !/hari/.test(q) ? K.addDays(K.today(), -29) : w.a, w.b), nm = w.n === 'hari ini' && !/hari/.test(q) ? '30 hari terakhir' : w.n;
    var it = Object.keys(t.items).map(function (k) { return t.items[k]; }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 5);
    if (!owner()) { var m = {}; notaSah().forEach(function (n) { if (n.t >= K.startOf(w.a) && n.t <= K.endOf(w.b)) n.items.forEach(function (i) { m[i.nama] = (m[i.nama] || { nama: i.nama, qty: 0, satuan: i.satuan }); m[i.nama].qty += i.qty; }); }); it = Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 5); nm = w.n + ' (transaksi kamu)'; }
    return it.length ? 'Terlaris ' + nm + ':' + list(it.map(function (x) { return esc(x.nama) + ' — ' + fmt(x.qty) + ' ' + esc(x.satuan); })) : 'Belum ada penjualan ' + nm + '.';
  }
  if (/tidak laku|ga laku|gak laku|tidak terjual/.test(q)) {
    if (!owner()) return rahasia;
    var tl = tidakLaku(30).slice(0, 8);
    return tl.length ? 'Tidak terjual 30 hari terakhir:' + list(tl.map(function (x) { return esc(x.b.nama) + ' — sisa ' + fmt(x.sisa) + ' ' + esc(x.b.satuan); })) : 'Semua barang berstok pernah terjual 30 hari ini.';
  }
  if (/belanja|restok|harus (di)?beli|menipis|habis/.test(q)) {
    var low = aktif().filter(function (b) { return K.statusStok(b, st[b.id].sisa) !== 'aman'; });
    return low.length ? low.length + ' barang perlu diisi:' + list(low.slice(0, 10).map(function (b) { return esc(b.nama) + ' — sisa ' + fmt(st[b.id].sisa) + ' (minimum ' + fmt(b.min) + ')'; })) : 'Semua stok masih aman.';
  }
  if (/kedaluwarsa|kadaluarsa|expired|basi/.test(q)) {
    var ex = aktif().filter(function (b) { var n = K.expSisa(b); return n !== null && n <= 30 && st[b.id].sisa > 0; });
    return ex.length ? 'Perlu dicek:' + list(ex.map(function (b) { return esc(b.nama) + ' — ' + (K.expSisa(b) < 0 ? 'sudah lewat ' : 'sampai ') + K.fd(b.exp); })) : 'Tidak ada barang yang kedaluwarsa dalam 30 hari (dari tanggal yang sudah diisi).';
  }
  if (/kasbon|hutang|utang|piutang/.test(q)) {
    var u = K.utangList().filter(function (c) { return c.saldo > 0; });
    return u.length ? 'Total kasbon belum lunas <b>' + rp(sum(u, function (c) { return c.saldo; })) + '</b>:' + list(u.slice(0, 8).map(function (c) { return esc(c.nama) + ' — ' + rp(c.saldo) + (c.telat ? ' (lewat tempo)' : ''); })) : 'Tidak ada kasbon yang belum lunas.';
  }
  if (/penjualan|omz?set|pemasukan|transaksi|pendapatan/.test(q)) {
    var ns = notaSah().filter(function (n) { return n.t >= K.startOf(w.a) && n.t <= K.endOf(w.b); });
    return (owner() ? 'Penjualan ' : 'Penjualan kamu ') + w.n + ': <b>' + rp(sum(ns, function (n) { return n.total; })) + '</b> dari ' + ns.length + ' transaksi.';
  }
  var b = cariBarang(q);
  if (b.length) return list(b.map(function (x) { return '<b>' + esc(x.nama) + '</b>: stok ' + fmt(st[x.id].sisa) + ' ' + esc(x.satuan) + ', eceran ' + rp(x.jual) + (x.jualG ? ', grosir ' + rp(x.jualG) : ''); }));
  return 'Maaf, aku belum paham. Coba tanya soal penjualan, stok, harga barang, kasbon, atau pilih contoh di bawah.';
}
var chat = [], chatUser = '';
function contoh() {
  var c = ['Penjualan hari ini', 'Barang terlaris', 'Stok menipis', 'Kasbon belum lunas', 'Barang kedaluwarsa'];
  return owner() ? c.concat(['Untung bulan ini', 'Pengeluaran bulan ini', 'Barang tidak laku']) : c;
}
function gelembung() { return chat.length ? chat.map(function (m) { return '<div class="msg-c ' + m.s + '">' + m.h + '</div>'; }).join('') : '<div class="msg-c bot">Halo! Tanya apa saja soal toko kamu, misalnya "stok indomie" atau "penjualan minggu ini".</div>'; }
function tanya(q) {
  q = String(q).trim().slice(0, 200); if (!q) return;
  chat.push({ s: 'me', h: esc(q) }, { s: 'bot', h: jawab(q) });
  if (chat.length > 40) chat = chat.slice(-40);
  var log = $('#asLog'); if (log) { log.innerHTML = gelembung(); log.scrollTop = log.scrollHeight; }
}
K.VIEWS.asisten = {
  html: function () {
    if (chatUser !== S.user.email) { chat = []; chatUser = S.user.email; }
    return kepala('Asisten Toko', 'Menjawab dari data toko kamu. Ini bukan AI generatif, jadi pertanyaannya seputar data toko.') +
      '<div class="card asis"><div id="asLog" aria-live="polite">' + gelembung() + '</div><div class="as-chips">' + contoh().map(function (c) { return '<button type="button" class="btn sm" data-act="as-tanya">' + c + '</button>'; }).join('') + '</div>' +
      '<form id="asForm"><input id="asQ" class="inp" placeholder="Tulis pertanyaan…" autocomplete="off" maxlength="200" aria-label="Pertanyaan"><button class="btn pri" type="submit">Tanya</button></form></div>';
  }
};
K.ACT['as-tanya'] = function (t) { tanya(t.textContent); };
document.addEventListener('submit', function (e) { if (e.target.id !== 'asForm') return; e.preventDefault(); tanya($('#asQ').value); $('#asQ').value = ''; });

/* =====================================================================
   4. BANTUAN + PANDUAN PENGGUNA BARU
   ===================================================================== */
var FAQ = [
  ['Jualan', 'Cara membuat transaksi', 'Buka Kasir, ketuk barang untuk masuk keranjang, isi uang bayar atau tekan "Uang pas", lalu "Bayar & Cetak Nota". Stok berkurang otomatis.', DUA],
  ['Jualan', 'Apa itu Mode Cepat?', 'Tombol di halaman Kasir. Menampilkan barang yang sering dibeli dan tombol "Uang pas & bayar". Di laptop: F2 cari barang, F4 uang pas, F9 bayar.', DUA],
  ['Jualan', 'Bayar pakai QRIS atau transfer', 'Pilih "Metode bayar". Pembayaran non-tunai tidak dihitung sebagai uang di laci saat Tutup Kasir. Pastikan uangnya sudah masuk sebelum menekan bayar.', DUA],
  ['Jualan', 'Salah input, bagaimana membatalkan?', 'Sebelum dibayar: "Kosongkan keranjang". Sesudah dibayar: pemilik membuka nota di Transaksi lalu "Batalkan nota"; stok kembali.', DUA],
  ['Barang', 'Menambah banyak barang sekaligus', 'Barang, lalu Impor. Unduh template, isi di Excel, simpan sebagai CSV, lalu unggah. Kolom "kategori" boleh ditambahkan.', ['pemilik']],
  ['Barang', 'Satuan dus atau renceng', 'Di form barang tekan "+ Tambah satuan grosir", isi nama dan isinya (mis. 1 dus = 40 pcs).', ['pemilik']],
  ['Barang', 'Stok masuk dan keluar', 'Menu Stok. Semua perubahan tersimpan sebagai riwayat.', ['pemilik']],
  ['Akun', 'Menambah kasir', 'Menu Pengguna, lalu Tambah Pengguna, isi email Google kasir. Kasir tidak bisa melihat modal, laba, dan pengeluaran.', ['pemilik']],
  ['Akun', 'Lupa password', 'Di halaman masuk tekan "Lupa password?" atau masuk dengan Google.', DUA],
  ['Data', 'Kalau internet putus', 'Aplikasi yang sudah terbuka tetap bisa dipakai. Perubahan dikirim saat online lagi. Jangan hapus data browser sebelum ikon sinkron kembali normal.', DUA],
  ['Data', 'Cadangan data', 'Pengaturan, lalu Unduh backup. Simpan filenya di tempat aman.', ['pemilik']]
];
function saringFaq(q) {
  var role = S.user.role, rows = FAQ.filter(function (f) { return f[3].indexOf(role) >= 0 && (!q || (f[1] + ' ' + f[2]).toLowerCase().indexOf(q) >= 0); }), g = '';
  return rows.length ? rows.map(function (f) { var h = f[0] !== g ? '<h3 class="faq-g">' + f[0] + '</h3>' : ''; g = f[0]; return h + '<details class="faq"><summary>' + f[1] + '</summary><p>' + f[2] + '</p></details>'; }).join('') : kosong('Tidak ketemu. Coba kata lain.');
}
K.VIEWS.bantuan = {
  html: function () {
    return kepala('Bantuan', 'Tutorial singkat dan pertanyaan yang sering muncul', '<button class="btn pri" type="button" data-act="tur">Mulai panduan</button>') +
      '<div class="card"><input id="faqQ" class="inp" placeholder="Cari bantuan…" autocomplete="off" aria-label="Cari bantuan"><div id="faqList">' + saringFaq('') + '</div></div>';
  }
};
document.addEventListener('input', function (e) { if (e.target.id === 'faqQ') $('#faqList').innerHTML = saringFaq(e.target.value.trim().toLowerCase()); });

var LANGKAH = [
  ['dashboard', 'Beranda', 'Ringkasan toko hari ini ada di sini.'],
  ['kasir', 'Kasir', 'Tempat melayani pembeli. Aktifkan Mode Cepat kalau antrean ramai.'],
  ['barang', 'Barang', 'Daftar barang, harga, dan sisa stok.'],
  ['keuangan', 'Keuangan', 'Riwayat transaksi, kasbon, dan laporan.', 'transaksi'],
  ['#bellBtn', 'Notifikasi', 'Stok menipis, barang kedaluwarsa, dan kejadian terbaru.'],
  ['asisten', 'Asisten', 'Tanya data toko pakai kalimat biasa.'],
  ['profil', 'Bantuan', 'Panduan ini bisa diulang kapan saja dari menu Bantuan.', 'bantuan']
];
var turI = 0;
function tampak(s) { return $$(s).filter(function (e) { return e.offsetParent !== null || getComputedStyle(e).position === 'fixed' && e.offsetWidth; })[0]; }
function sasaran(l) {
  if (l[0].charAt(0) === '#') return tampak(l[0]);
  return tampak('#nav a[href="#' + l[0] + '"]') || tampak('#bnav a[href="#' + l[0] + '"]') || (l[3] && tampak('#nav a[href="#' + l[3] + '"]'));
}
function selesaiTur() { var t = $('#tur'); if (t) t.remove(); simpan('tur', 1); var k = $('#turAjak'); if (k) k.remove(); }
function langkahTur() {
  var ada = LANGKAH.filter(sasaran);
  if (turI >= ada.length) { selesaiTur(); K.toast('Panduan selesai. Selamat berjualan!', 'ok'); return; }
  var l = ada[turI], r = sasaran(l).getBoundingClientRect(), t = $('#tur');
  if (!t) { t = document.createElement('div'); t.id = 'tur'; t.innerHTML = '<div class="tur-s"></div><div class="tur-k" role="dialog" aria-live="polite"></div>'; document.body.appendChild(t); }
  var s = t.firstChild, k = t.lastChild;
  s.style.cssText = 'left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px';
  k.innerHTML = '<small>' + (turI + 1) + ' dari ' + ada.length + '</small><b>' + l[1] + '</b><p>' + l[2] + '</p><div class="mbtn"><button class="btn" type="button" data-act="tur-stop">Lewati</button><button class="btn pri" type="button" data-act="tur-next">' + (turI === ada.length - 1 ? 'Selesai' : 'Lanjut') + '</button></div>';
  var W = window.innerWidth, H = window.innerHeight, kw = Math.min(300, W - 24);
  k.style.width = kw + 'px';
  var x = r.right + 16, y = r.top;
  if (x + kw > W - 12) { x = Math.max(12, Math.min(W - kw - 12, r.left)); y = r.bottom + 16; }
  if (y + k.offsetHeight > H - 12) y = Math.max(12, r.top - k.offsetHeight - 16);
  k.style.left = x + 'px'; k.style.top = y + 'px';
  $('[data-act=tur-next]', k).focus();
}
K.ACT.tur = function () { turI = 0; window.scrollTo(0, 0); langkahTur(); };
K.ACT['tur-next'] = function () { turI++; langkahTur(); };
K.ACT['tur-stop'] = selesaiTur;
window.addEventListener('resize', function () { if ($('#tur')) langkahTur(); });
window.addEventListener('hashchange', function () { var t = $('#tur'); if (t) t.remove(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#tur')) selesaiTur(); });

/* =====================================================================
   5. QUICK POS (MODE CEPAT)
   ===================================================================== */
function seringDibeli() {
  var m = {}, st = K.stok(), batas = Date.now() - 30 * 86400000;
  notaSah().forEach(function (n) { if (n.t >= batas) n.items.forEach(function (i) { m[i.barangId] = (m[i.barangId] || 0) + 1; }); });
  return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).map(K.barangById).filter(function (b) { return b && !b.arsip && st[b.id].sisa > 0; }).slice(0, 8);
}
function uangPas() {
  var t = K.calcCart().total; if (!t) return false;
  S.k.bayar = t; K.setMoney($('#kBayar'), t); K.renderTotals(); return true;
}
function pasangKasir() {
  var on = !!baca('cepat', 0), ph = $('#view .ph'), pos = $('#view .pos');
  if (!ph || !pos) return;
  pos.classList.toggle('cepat', on);
  ph.insertAdjacentHTML('beforeend', '<button type="button" class="btn' + (on ? ' pri' : '') + '" data-act="cepat" aria-pressed="' + on + '" title="Tampilan ringkas untuk antrean ramai">Mode Cepat</button>');
  var srow = $('.srow', pos), kat = K.kategoriList();
  if (kat.length) srow.insertAdjacentHTML('afterend', '<div class="kat-chips">' + [''].concat(kat).map(function (c) { return '<button type="button" class="btn sm' + ((S.kat || '') === c ? ' pri' : '') + '" data-act="kat" data-v="' + esc(c) + '">' + (c ? esc(c) : 'Semua') + '</button>'; }).join('') + '</div>');
  if (!on) return;
  var s = seringDibeli();
  if (s.length) srow.insertAdjacentHTML('afterend', '<div class="fav"><small class="mut">Sering dibeli</small><div>' + s.map(function (b) { return '<button type="button" class="btn" data-act="add" data-id="' + b.id + '">' + esc(b.nama) + '</button>'; }).join('') + '</div></div>');
  $('#kBayarBtn').insertAdjacentHTML('beforebegin', '<button type="button" class="btn pri lg" data-act="pas-bayar">Uang pas &amp; bayar</button>');
  if (window.matchMedia('(min-width:900px)').matches) $('#kSearch').focus();
}
K.ACT.cepat = function () { simpan('cepat', baca('cepat', 0) ? 0 : 1); K.render(false); };
K.ACT.kat = function (t) { S.kat = t.dataset.v; $$('[data-act=kat]').forEach(function (b) { b.classList.toggle('pri', b === t); }); K.renderPList(); };
K.ACT['pas-bayar'] = function () { if (uangPas()) $('#kBayarBtn').click(); else K.toast('Keranjang masih kosong.', 'warn'); };
document.addEventListener('keydown', function (e) {
  if (!S.user || S.view !== 'kasir' || !$('#overlay').hidden || !baca('cepat', 0)) return;
  if (e.key === 'F2') { e.preventDefault(); $('#kSearch').focus(); $('#kSearch').select(); }
  else if (e.key === 'F4') { e.preventDefault(); uangPas(); }
  else if (e.key === 'F9' && !e.repeat) { e.preventDefault(); $('#kBayarBtn').click(); }
});
document.addEventListener('change', function (e) { if (e.target.id === 'kMetode') { S.k.metode = e.target.value; K.renderTotals(); } });

/* =====================================================================
   6. DASHBOARD: atur susunan + grafik harian/mingguan/bulanan
   ===================================================================== */
var WIDGET = [
  ['stat', 'Kartu angka', '.cards'], ['grafik', 'Grafik penjualan', 'Penjualan 7 hari'], ['nota', 'Transaksi terbaru', 'Transaksi terbaru'],
  ['stok', 'Stok menipis', 'Stok menipis'], ['laris', 'Terlaris bulan ini', 'Terlaris bulan ini'], ['akt', 'Aktivitas toko', 'Aktivitas toko']
];
function susunan() {
  var s = baca('dash', null) || {}, urut = (s.urut || []).filter(function (id) { return WIDGET.some(function (w) { return w[0] === id; }); });
  WIDGET.forEach(function (w) { if (urut.indexOf(w[0]) < 0) urut.push(w[0]); });
  return { urut: urut, sembunyi: s.sembunyi || [] };
}
function deret(mode) {
  var tk = K.today(), out = [], i, a, b;
  for (i = mode === 'hari' ? 6 : (mode === 'minggu' ? 7 : 5); i >= 0; i--) {
    if (mode === 'hari') { a = b = K.addDays(tk, -i); out.push({ l: a.slice(8), t: K.fd(a), v: calc(a, b).pemasukan }); }
    else if (mode === 'minggu') { b = K.addDays(tk, -7 * i); a = K.addDays(b, -6); out.push({ l: a.slice(8) + '/' + a.slice(5, 7), t: K.fd(a) + ' – ' + K.fd(b), v: calc(a, b).pemasukan }); }
    else { var x = tk.split('-'), d0 = new Date(+x[0], +x[1] - 1 - i, 1), d1 = new Date(+x[0], +x[1] - i, 0); a = K.dkey(d0.getTime()); b = K.dkey(d1.getTime()); out.push({ l: a.slice(5, 7) + '/' + a.slice(2, 4), t: 'Bulan ' + a.slice(5, 7) + '/' + a.slice(0, 4), v: calc(a, b).pemasukan }); }
  }
  return out;
}
var JUDUL = { hari: 'Penjualan 7 hari', minggu: 'Penjualan 8 minggu', bulan: 'Penjualan 6 bulan' };
function isiGrafik(card) {
  var m = baca('grafik', 'hari'), d = deret(m), tot = sum(d, function (x) { return x.v; });
  card.innerHTML = '<div class="chd"><h2>' + JUDUL[m] + '</h2><span class="mut">' + rp(tot) + '</span></div><div class="seg seg-g">' +
    [['hari', 'Harian'], ['minggu', 'Mingguan'], ['bulan', 'Bulanan']].map(function (x) { return '<button type="button" data-act="grafik" data-v="' + x[0] + '" class="' + (x[0] === m ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
    (tot ? K.miniBars(d) : K.emptyBox('chart', 'Belum ada penjualan pada periode ini'));
}
K.ACT.grafik = function (t) { simpan('grafik', t.dataset.v); isiGrafik(t.closest('.card')); };
function pasangDashboard() {
  var view = $('#view'), grid = $('.dash', view), cards = $('.cards', view);
  var ph = $('.ph .acts', view);
  if (ph) ph.insertAdjacentHTML('beforeend', '<a class="btn" href="#asisten">' + ico('chat') + 'Tanya Asisten</a>');
  if (!baca('tur', 0)) $('.ph', view).insertAdjacentHTML('afterend', '<div class="card ajak" id="turAjak"><span><b>Baru pakai Tokoku?</b> Lihat panduan singkat, kurang dari 1 menit.</span><div><button type="button" class="btn pri sm" data-act="tur">Mulai panduan</button><button type="button" class="btn sm" data-act="tur-stop">Nanti saja</button></div></div>');
  if (!owner() || !grid || !cards) return;
  var el = { stat: cards };
  $$(':scope > .card', grid).forEach(function (c) {
    var h = $('h2', c), t = h ? h.textContent : '';
    WIDGET.forEach(function (w) { if (w[2] === t) el[w[0]] = c; });
  });
  if (el.grafik) isiGrafik(el.grafik);
  var s = susunan();
  /* kartu angka boleh ditaruh di atas atau di bawah kartu lain */
  var iStat = s.urut.indexOf('stat');
  s.urut.forEach(function (id) { if (id !== 'stat' && el[id]) grid.appendChild(el[id]); });
  if (iStat > 0) grid.parentNode.insertBefore(cards, grid.nextSibling);
  s.sembunyi.forEach(function (id) { if (el[id]) el[id].hidden = true; });
  ph.insertAdjacentHTML('beforeend', '<button type="button" class="btn" data-act="atur">' + ico('settings') + 'Atur</button>');
}
function modalAtur() {
  var s = susunan();
  K.openModal('<h3>Atur dashboard</h3><p class="mut">Centang yang mau ditampilkan dan ubah urutannya. Tersimpan di perangkat ini.</p><ul class="atur">' + s.urut.map(function (id, i) {
    var w = WIDGET.filter(function (x) { return x[0] === id; })[0];
    return '<li><label class="chk"><input type="checkbox" data-w="' + id + '"' + (s.sembunyi.indexOf(id) < 0 ? ' checked' : '') + '> ' + w[1] + '</label><span><button type="button" class="btn sm" data-act="atur-geser" data-w="' + id + '" data-d="-1" aria-label="Naikkan ' + w[1] + '"' + (i ? '' : ' disabled') + '>↑</button><button type="button" class="btn sm" data-act="atur-geser" data-w="' + id + '" data-d="1" aria-label="Turunkan ' + w[1] + '"' + (i < s.urut.length - 1 ? '' : ' disabled') + '>↓</button></span></li>';
  }).join('') + '</ul><div class="mbtn"><button type="button" class="btn" data-act="atur-reset">Kembalikan awal</button><button type="button" class="btn pri" data-act="atur-selesai">Selesai</button></div>');
}
K.ACT.atur = modalAtur;
K.ACT['atur-geser'] = function (t) {
  var s = susunan(), i = s.urut.indexOf(t.dataset.w), j = i + +t.dataset.d;
  if (j < 0 || j >= s.urut.length) return;
  s.urut.splice(j, 0, s.urut.splice(i, 1)[0]); simpan('dash', s); modalAtur();
};
K.ACT['atur-reset'] = function () { simpan('dash', null); modalAtur(); };
K.ACT['atur-selesai'] = function () { K.closeModal(); K.render(false); };
document.addEventListener('change', function (e) {
  var t = e.target; if (!t.matches || !t.matches('.atur input[data-w]')) return;
  var s = susunan(), i = s.sembunyi.indexOf(t.dataset.w);
  if (t.checked && i >= 0) s.sembunyi.splice(i, 1); else if (!t.checked && i < 0) s.sembunyi.push(t.dataset.w);
  simpan('dash', s);
});

/* ---------- barang: filter kategori + ekspor ---------- */
function pasangBarang() {
  var f = $('#bFilter'), kat = K.kategoriList();
  if (!f) return;
  if (K.barangUI.kat && kat.indexOf(K.barangUI.kat) < 0) { K.barangUI.kat = ''; K.renderBarangRows(); }
  if (kat.length) f.insertAdjacentHTML('afterend', '<select id="bKat" class="inp" aria-label="Kategori"><option value="">Semua kategori</option>' + kat.map(function (c) { return '<option' + (K.barangUI.kat === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>');
  if (owner()) f.parentNode.insertAdjacentHTML('beforeend', '<button type="button" class="btn" data-act="ekspor-barang" title="File CSV, bisa dibuka di Excel">Ekspor Excel</button>');
}
document.addEventListener('change', function (e) { if (e.target.id === 'bKat') { K.barangUI.kat = e.target.value; K.renderBarangRows(); } });
K.ACT['ekspor-barang'] = function () {
  if (!owner()) return;
  var st = K.stok(), rows = [['nama', 'satuan', 'harga_modal', 'harga_jual', 'harga_grosir', 'stok_awal', 'stok_minimum', 'kode_barcode', 'kategori', 'kedaluwarsa']];
  aktif().forEach(function (b) { rows.push([b.nama, b.satuan, b.modal, b.jual, b.jualG || '', st[b.id].sisa, b.min, b.kode || '', b.kategori || '', b.exp || '']); });
  /* teks yang diawali = + - @ diberi tanda kutip agar tidak dijalankan Excel sebagai rumus */
  K.unduh('barang-tokoku-' + K.today() + '.csv', '\ufeff' + rows.map(function (r) { return r.map(function (v) { if (typeof v === 'string' && /^[=+\-@]/.test(v)) v = "'" + v; return K.csvCell(v); }).join(';'); }).join('\r\n'), 'text/csv;charset=utf-8');
};

/* ---------- unduh nota sebagai gambar ---------- */
K.ACT['nota-unduh'] = function (t) {
  var n = D().nota.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!n) return;
  var toko = D().toko, L = [], W = 420;
  var c = function (a) { L.push([a, '', 'c']); }, r = function (a, b, tebal) { L.push([a, b || '', tebal ? 'b' : '']); }, garis = function () { L.push(['', '', 'g']); };
  c(toko.nama); if (toko.alamat) c(toko.alamat); if (toko.telp) c('Telp ' + toko.telp); if (n.batal) c('*** DIBATALKAN ***'); garis();
  r('No', n.no); r('Tanggal', K.fdt(n.t)); r('Kasir', n.kasir); if (n.pembeli) r('Pembeli', n.pembeli); if (n.kasbon) r('Status', 'KASBON - ' + n.kasbon); garis();
  n.items.forEach(function (i) { r(i.nama); r('  ' + fmt(i.jumlah) + ' ' + i.unit + ' x ' + fmt(i.harga), fmt(i.sub)); }); garis();
  r('Subtotal', fmt(n.subtotal)); if (n.diskon) r('Diskon ' + n.diskonP + '%', '-' + fmt(n.diskon)); r('TOTAL', fmt(n.total), 1); r('Bayar', fmt(n.bayar)); r('Kembali', fmt(n.kembali)); if (n.metode) r('Metode', n.metode); garis(); c(toko.footer || 'Terima kasih');
  var cv = document.createElement('canvas'), H = L.length * 26 + 48; cv.width = W * 2; cv.height = H * 2;
  var g = cv.getContext('2d'); g.scale(2, 2); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#111';
  L.forEach(function (l, i) {
    var y = 40 + i * 26;
    g.font = (l[2] === 'b' ? 'bold ' : '') + '15px monospace';
    if (l[2] === 'g') { g.textAlign = 'left'; g.fillText(new Array(43).join('-'), 22, y); return; }
    if (l[2] === 'c') { g.textAlign = 'center'; g.fillText(String(l[0]), W / 2, y, W - 40); return; }
    g.textAlign = 'right'; var kanan = g.measureText(String(l[1])).width; g.fillText(String(l[1]), W - 22, y);
    g.textAlign = 'left'; g.fillText(String(l[0]), 22, y, W - 54 - kanan);
  });
  cv.toBlob(function (blob) { K.unduh('nota-' + n.no + '.png', blob, 'image/png'); });
};

/* ---------- pasang ke tiap halaman ---------- */
function tautanHub(href, ikon, j, s) { return '<a class="hub-i" href="' + href + '">' + ico(ikon) + '<span><b>' + j + '</b><small>' + s + '</small></span><i class="chev" aria-hidden="true">&rsaquo;</i></a>'; }
K.HOOK.view.push(function () {
  var v = S.view, hub = $('#view .hub');
  if (v !== 'dashboard') { var t = $('#turAjak'); if (t) t.remove(); }
  if (v === 'kasir') pasangKasir();
  else if (v === 'dashboard') pasangDashboard();
  else if (v === 'barang') pasangBarang();
  else if (v === 'keuangan' && hub && owner()) hub.insertAdjacentHTML('beforeend', tautanHub('#insight', 'bulb', 'Insight Bisnis', 'Tren, saran, dan perkiraan stok'));
  else if (v === 'profil' && hub) hub.insertAdjacentHTML('beforeend', tautanHub('#asisten', 'chat', 'Asisten Toko', 'Tanya data toko') + tautanHub('#bantuan', 'help', 'Bantuan', 'Tutorial dan tanya jawab'));
});

/* ---------- pita saat internet terputus ---------- */
function jaringan() {
  var p = $('#pitaOff');
  if (navigator.onLine !== false) { if (p) { p.remove(); K.toast('Internet tersambung lagi.', 'ok'); } return; }
  if (p) return;
  p = document.createElement('div'); p.id = 'pitaOff'; p.setAttribute('role', 'status'); p.textContent = 'Internet terputus. Perubahan disimpan di perangkat dan dikirim saat online.';
  document.body.appendChild(p);
}
window.addEventListener('online', jaringan); window.addEventListener('offline', jaringan);
})();
