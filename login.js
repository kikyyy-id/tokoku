/* Animasi halaman login: toko kecil yang suasananya mengikuti jam perangkat.
   Gambar vektor (SVG) buatan sendiri, jadi tajam di layar apa pun dan ringan. */
(function () {
'use strict';
var auth = document.getElementById('auth'), stage = document.getElementById('stage');
if (!auth || !stage) return;
var tenang = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

var SUASANA = {
  pagi: { nama: 'Pagi', langit: ['#7cc6ff', '#ffe3c4'], bukit: ['#9fd1b0', '#7dbf8e'], kota: '#a9c4e4', tanah: '#79c06c', jalan: '#6d7890', gelap: 0, sinar: '#ffd766', sapa: 'Selamat pagi! Toko siap dibuka.' },
  siang: { nama: 'Siang', langit: ['#3f9df5', '#cdeaff'], bukit: ['#8fd08a', '#69ba70'], kota: '#93b9e8', tanah: '#6fbf5f', jalan: '#6b768d', gelap: 0, sinar: '#ffe14d', sapa: 'Selamat siang! Semoga dagangan laris.' },
  sore: { nama: 'Sore', langit: ['#5a4fb0', '#ffa45c'], bukit: ['#8a7a86', '#6d6a6f'], kota: '#6f5f93', tanah: '#6f9456', jalan: '#575a70', gelap: .18, sinar: '#ff8a3d', sapa: 'Selamat sore! Waktunya cek penjualan.' },
  malam: { nama: 'Malam', langit: ['#060b22', '#27386e'], bukit: ['#1b2c4c', '#15243d'], kota: '#17264a', tanah: '#1f4038', jalan: '#262d45', gelap: .4, sinar: '#eef2ff', sapa: 'Selamat malam! Jangan lupa tutup kasir.' }
};
function jamKini() { var h = new Date().getHours(); return h >= 5 && h < 10 ? 'pagi' : h >= 10 && h < 15 ? 'siang' : h >= 15 && h < 18 ? 'sore' : 'malam'; }

function r(x, y, w, h, isi, rx, tambah) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + isi + '" ' + (tambah || '') + '/>'; }
function o(x, y, rad, isi, tambah) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + isi + '" ' + (tambah || '') + '/>'; }
function p(d, isi, tambah) { return '<path d="' + d + '" fill="' + isi + '" ' + (tambah || '') + '/>'; }
function awan(id, s) { return '<g id="' + id + '" class="awan" opacity=".92"><g transform="scale(' + s + ')">' + o(0, 0, 26, '#fff') + o(30, -10, 32, '#fff') + o(64, 2, 24, '#fff') + r(-4, 0, 72, 26, '#fff', 13) + '</g></g>'; }
function pohon(x, y, s, id) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + r(-7, -52, 14, 54, '#8a5a36', 5) +
    '<g id="' + id + '">' + o(0, -92, 46, '#3fa15c') + o(-32, -68, 30, '#359352') + o(32, -70, 32, '#4bb168') + o(-10, -108, 20, '#62c47c') + '</g></g>';
}
/* orang: kaki dan tangan terpisah supaya bisa melangkah */
function orang(id, baju, celana, rambut, kulit, tas) {
  return '<g id="' + id + '"><ellipse cx="0" cy="2" rx="22" ry="5" fill="#000" opacity=".18"/>' +
    '<g class="kk">' + r(-9, -34, 9, 35, celana, 4) + '</g><g class="kn">' + r(1, -34, 9, 35, celana, 4) + '</g>' +
    '<g class="tk">' + r(-17, -70, 8, 30, baju, 4) + '</g>' + r(-13, -73, 27, 43, baju, 11) +
    o(0, -88, 15, kulit) + p('M-16 -89q1 -20 18 -19q17 1 15 17q-9 -9 -19 -6q-6 2 -8 12z', rambut) +
    o(5, -88, 1.9, '#23150f') + p('M4 -81q4 3 7 0', 'none', 'stroke="#7c2d2d" stroke-width="1.8" stroke-linecap="round"') +
    '<g class="tn">' + r(9, -70, 8, 30, baju, 4) + (tas ? '<g class="tas">' + p('M6 -44q7 -12 14 0', 'none', 'stroke="#8a5a36" stroke-width="3"') + r(3, -44, 22, 24, tas, 4) + o(9, -45, 5, '#e4574f') + o(18, -46, 5, '#54a84f') + '</g>' : '') + '</g></g>';
}
function barang(x, y) {
  var w = ['#e4574f', '#3f7fd6', '#43a96b', '#f2b832', '#a06ac9', '#ff8a5c'], s = '';
  for (var i = 0; i < 7; i++) s += i % 3 === 1 ? r(x + i * 19, y - 24, 13, 24, w[(i + x) % 6], 6) + r(x + i * 19 + 3, y - 29, 7, 6, '#fff', 2) : r(x + i * 19, y - 18 - (i % 2) * 6, 15, 18 + (i % 2) * 6, w[(i * 2 + y) % 6], 3) + r(x + i * 19 + 3, y - 12, 9, 5, '#fff', 1, 'opacity=".8"');
  return s;
}
function susun() {
  var i, s = '<svg class="toko-svg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
    '<linearGradient id="gLangit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" id="l0"/><stop offset="1" id="l1"/></linearGradient>' +
    '<radialGradient id="gSinar"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="cKiri">' + r(164, 500, 168, 150, '#000') + '</clipPath><clipPath id="cPintu">' + r(352, 500, 96, 190, '#000') + '</clipPath></defs>' +
    r(-1200, -1200, 3200, 2000, 'url(#gLangit)') + '<g id="bintang">';
  for (i = 0; i < 90; i++) s += o(Math.round(-500 + ((i * 197) % 1800)), Math.round(-200 + ((i * 131) % 620)), i % 7 ? 1.6 : 2.8, '#fff', 'class="bt" style="animation-delay:-' + (i % 9) * .4 + 's"');
  s += '</g><g id="benda">' + o(0, 0, 80, 'url(#gSinar)', 'id="halo"') + o(0, 0, 34, '#ffd766', 'id="bola"') + '<g id="kawah">' + o(-10, -8, 7, '#c9d2ee') + o(11, 9, 5, '#c9d2ee') + o(8, -14, 3, '#c9d2ee') + '</g></g>' +
    awan('aw1', 1) + awan('aw2', .7) + awan('aw3', .85) + '<g id="burung" fill="none" stroke="#33446b" stroke-width="3" stroke-linecap="round"><path/><path/><path/></g>';
  /* kota jauh dan bukit */
  s += '<g id="jauh"><g id="kota">';
  var tg = [150, 210, 120, 250, 175, 130, 230, 160, 200, 140, 260, 170, 190];
  for (i = 0; i < tg.length; i++) {
    var x = -420 + i * 130; s += r(x, 640 - tg[i], 92, tg[i], 'currentColor', 6);
    for (var j = 0; j < 12; j++) if ((i * 7 + j * 5) % 4 === 0) s += r(x + 14 + (j % 3) * 25, 660 - tg[i] + Math.floor(j / 3) * 30, 12, 14, '#ffd56b', 2, 'class="jendela"');
  }
  s += '</g>' + p('M-1200 650Q-700 520 -200 620T500 600T1200 590T2000 640V900H-1200z', '#000', 'id="bk1"') + '</g>';
  s += p('M-1200 690Q-500 620 100 665T900 650T2000 670V900H-1200z', '#000', 'id="bk2"') + r(-1200, 676, 3200, 400, '#000', 0, 'id="rumput"');
  /* trotoar dan jalan */
  s += r(-1200, 690, 3200, 34, '#d9dde6') + r(-1200, 724, 3200, 400, '#000', 0, 'id="aspal"') + r(-1200, 721, 3200, 5, '#b9c0ce');
  for (i = -8; i < 18; i++) s += r(i * 110, 764, 56, 6, '#fff', 3, 'opacity=".55"');
  s += pohon(62, 694, 1.05, 'ph1') + pohon(748, 694, .92, 'ph2');
  /* bangunan toko */
  s += '<g id="gedung"><ellipse cx="400" cy="692" rx="300" ry="12" fill="#000" opacity=".2"/>' +
    r(140, 418, 520, 272, '#fbead1', 8) + r(128, 396, 544, 34, '#1e3a78', 10) + r(140, 660, 520, 30, '#c98b5a');
  /* jendela kiri: kasir */
  s += r(158, 494, 180, 162, '#1e3a78', 10) + r(164, 500, 168, 150, '#bfe3ff', 6, 'class="kaca"') + '<g clip-path="url(#cKiri)">' + r(164, 500, 168, 44, '#e9d2b0') + barang(178, 542) + r(172, 542, 152, 5, '#a9713f') +
    '<g id="kasir">' + r(206, 590, 46, 70, '#1d5fd1', 18) + r(217, 590, 24, 70, '#163c8c', 8) + '<g id="kepalaKasir">' + o(229, 572, 20, '#c98862') + p('M207 576q-6 -34 22 -34q30 0 24 36q-5 -12 -6 -18q-16 10 -36 3q-1 6 -4 13z', '#3a2016') + '<g class="mata">' + o(222, 573, 2.4, '#23150f') + o(236, 573, 2.4, '#23150f') + '</g>' + p('M222 581q7 7 14 0', 'none', 'stroke="#7c2d2d" stroke-width="2.4" stroke-linecap="round"') + '</g>' +
    '<g id="lambai">' + r(246, 590, 10, 36, '#1d5fd1', 5) + o(251, 628, 6, '#c98862') + '</g></g>' +
    r(164, 622, 168, 28, '#b97f4b') + r(164, 618, 168, 8, '#8f5c32') + r(268, 594, 42, 26, '#25324f', 4) + r(272, 598, 34, 16, '#46d6a0', 2, 'id="layar"') + '</g>';
  /* jendela kanan: rak */
  s += r(462, 494, 180, 162, '#1e3a78', 10) + r(468, 500, 168, 150, '#bfe3ff', 6, 'class="kaca"') + r(468, 500, 168, 150, '#f1dcbb', 6, 'opacity=".75"') +
    barang(486, 546) + r(478, 546, 150, 5, '#a9713f') + barang(486, 594) + r(478, 594, 150, 5, '#a9713f') + barang(486, 642) + r(478, 642, 150, 5, '#a9713f');
  /* pintu geser */
  s += r(344, 492, 112, 198, '#1e3a78', 8) + r(352, 500, 96, 190, '#6b4a34') + '<g clip-path="url(#cPintu)">' + r(352, 500, 96, 190, '#f3cf94', 0, 'opacity=".9"') + barang(346, 580) + r(352, 580, 96, 5, '#a9713f') + '<g id="dalam"></g>' +
    '<g id="pKiri">' + r(352, 500, 48, 190, '#a9d8ff', 0, 'opacity=".78"') + r(352, 500, 48, 190, 'none', 0, 'stroke="#1e3a78" stroke-width="4"') + r(388, 582, 5, 34, '#1e3a78', 2) + '</g><g id="pKanan">' + r(400, 500, 48, 190, '#a9d8ff', 0, 'opacity=".78"') + r(400, 500, 48, 190, 'none', 0, 'stroke="#1e3a78" stroke-width="4"') + r(407, 582, 5, 34, '#1e3a78', 2) + '</g></g>';
  /* tenda */
  s += '<g id="tenda">';
  for (i = 0; i < 12; i++) { var tx = 140 + i * 43.33, c = i % 2 ? '#fff7ea' : '#ee5a4f'; s += p('M' + tx + ' 430h43.33l3 44h-49z', c) + p('M' + (tx - 3) + ' 473a24.6 18 0 0 0 49.3 0z', c); }
  s += '</g>' + '<g id="tanda" transform="translate(616 512)">' + p('M-16 -18L0 -34L16 -18', 'none', 'stroke="#6b4a34" stroke-width="2.5"') + r(-34, -20, 68, 30, '#fff', 8, 'stroke="#1e3a78" stroke-width="3"') + '<text id="buka" x="0" y="2" text-anchor="middle" font-family="Inter,Arial" font-weight="800" font-size="18" fill="#0f9d58">BUKA</text></g>' +
    /* pot, keranjang buah */
    r(150, 668, 70, 22, '#a9713f', 4) + o(163, 668, 10, '#e4574f') + o(181, 665, 11, '#f2b832') + o(199, 668, 10, '#54a84f') + o(213, 669, 8, '#e4574f') +
    p('M612 690l-6 -28h34l-6 28z', '#c66a3d') + o(614, 652, 13, '#3fa15c') + o(632, 652, 13, '#4bb168') + o(623, 640, 14, '#62c47c') + '</g>';
  /* lapisan gelap untuk sore/malam, lalu cahaya di atasnya */
  s += r(-1200, -1200, 3200, 2400, '#0b1440', 0, 'id="tirai" pointer-events="none"');
  s += '<g id="cahaya" style="mix-blend-mode:screen">' + '<ellipse cx="248" cy="575" rx="150" ry="125" fill="url(#gSinar)"/><ellipse cx="552" cy="575" rx="150" ry="125" fill="url(#gSinar)"/><ellipse cx="400" cy="700" rx="150" ry="60" fill="url(#gSinar)"/><ellipse cx="400" cy="366" rx="220" ry="70" fill="url(#gSinar)" opacity=".7"/></g>';
  s += '<g id="papan">' +
    r(240, 332, 320, 76, '#0e2a63', 18) + r(248, 340, 304, 60, '#1d5fd1', 13) +
    '<text x="400" y="384" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-weight="800" font-size="42" letter-spacing="4" fill="#fff">TOKOKU</text>';
  for (i = 0; i < 13; i++) s += o(258 + i * 23.7, 340, 3.5, '#ffe08a', 'class="lp" style="animation-delay:-' + (i % 3) * .3 + 's"') + o(258 + i * 23.7, 400, 3.5, '#ffe08a', 'class="lp" style="animation-delay:-' + ((i + 1) % 3) * .3 + 's"');
  s += '</g>';
  /* lampu jalan */
  s += '<g transform="translate(112 694)">' + r(-4, -176, 8, 178, '#2d3752', 3) + p('M0 -172q2 -18 22 -18', 'none', 'stroke="#2d3752" stroke-width="7"') + o(26, -184, 11, '#fff2bd', 'id="bohlam"') + '<g id="pijar">' + o(26, -184, 54, 'url(#gSinar)') + p('M18 -180L-30 2h112L34 -180z', '#ffd98a', 'opacity=".14"') + '</g></g>';
  /* pembeli, motor antar, kucing, kunang-kunang */
  s += orang('o1', '#8a63d2', '#2e3d66', '#4a2a1c', '#f0b48c', '#d9b27c') + orang('o2', '#f2873f', '#3b4a63', '#1c1512', '#b87a55', '#e8e2d3') +
    '<g id="motor"><ellipse cx="0" cy="16" rx="56" ry="6" fill="#000" opacity=".25"/>' + o(-34, 2, 15, '#1b2033') + o(34, 2, 15, '#1b2033') + o(-34, 2, 5, '#cfd6e6') + o(34, 2, 5, '#cfd6e6') + p('M-42 -8h50l10 -16h16l8 24h-26l-8 8h-40z', '#1d5fd1') + r(-56, -46, 36, 32, '#f2b832', 5) + '<text x="-38" y="-25" text-anchor="middle" font-size="12" font-weight="800" font-family="Arial" fill="#5a3b00">TKU</text>' + r(-10, -46, 20, 36, '#e4574f', 9) + o(2, -58, 13, '#f0b48c') + p('M-12 -60q2 -18 18 -15q10 3 10 13z', '#1e3a78') + r(2, -40, 24, 7, '#e4574f', 3) + o(46, -14, 5, '#fff2bd', 'id="lampuMotor"') + '</g>' +
    '<g id="kucing" transform="translate(690 690)"><path id="ekor" fill="none" stroke="#e58c3a" stroke-width="7" stroke-linecap="round"/>' + '<ellipse cx="0" cy="-13" rx="17" ry="15" fill="#f2a04a"/>' + o(-6, -33, 12, '#f2a04a') + p('M-17 -37l1 -15l10 8zM-2 -44l10 -8l1 15z', '#f2a04a') + '<g class="mata">' + o(-10, -34, 2, '#23150f') + o(-2, -34, 2, '#23150f') + '</g></g>' +
    '<g id="kunang">';
  for (i = 0; i < 14; i++) s += o(0, 0, 2.6, '#fff3a6');
  s += '</g>';
  /* balon obrolan */
  s += '<g id="obrol" opacity="0"><rect id="kotakObrol" y="-26" height="38" rx="14" fill="#fff"/><path d="M-7 11l7 10l7 -10z" fill="#fff"/><text id="teksObrol" text-anchor="middle" y="-1" font-family="Inter,Segoe UI,Arial" font-weight="700" font-size="17" fill="#12233f"></text></g></svg>';
  return s;
}

var bungkus = document.createElement('div'); bungkus.className = 'toko-lapis'; bungkus.innerHTML = susun();
var pilihan = document.createElement('div'); pilihan.className = 'jam-pilih';
pilihan.innerHTML = ['pagi', 'siang', 'sore', 'malam'].map(function (k) { return '<button type="button" data-jam="' + k + '">' + SUASANA[k].nama + '</button>'; }).join('');
stage.insertBefore(bungkus, stage.firstChild); stage.appendChild(pilihan);
var svg = bungkus.firstChild, $ = function (id) { return svg.querySelector('#' + id); };
var sapa = document.getElementById('sapa'), pilih = '', kini = '', vy = 0, vh = 800, mx = 0;

function ukur() {
  var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  var a = w / h, vw = Math.max(690, 585 * a); vh = vw / a; vy = 800 - vh;
  svg.setAttribute('viewBox', (400 - vw / 2) + ' ' + vy + ' ' + vw + ' ' + vh);
  letakBenda(); if (!jalan) gambar(waktu);
}
function letakBenda() {
  var x = { pagi: 150, siang: 640, sore: 665, malam: 650 }[kini] || 640, y = vy + Math.max(62, vh * ({ pagi: .24, siang: .14, sore: .27, malam: .17 }[kini] || .2));
  $('benda').setAttribute('transform', 'translate(' + x + ' ' + Math.min(y, 372) + ')');
}
function atur(nama) {
  var s = SUASANA[nama]; kini = nama;
  $('l0').setAttribute('stop-color', s.langit[0]); $('l1').setAttribute('stop-color', s.langit[1]);
  $('kota').style.color = s.kota; $('bk1').setAttribute('fill', s.bukit[0]); $('bk2').setAttribute('fill', s.bukit[1]);
  $('rumput').setAttribute('fill', s.tanah); $('aspal').setAttribute('fill', s.jalan);
  $('tirai').setAttribute('opacity', s.gelap);
  var lampu = nama === 'malam' ? 1 : nama === 'sore' ? .6 : 0;
  $('cahaya').setAttribute('opacity', lampu * .42); $('pijar').setAttribute('opacity', lampu); $('lampuMotor').setAttribute('opacity', lampu);
  $('bintang').style.display = nama === 'malam' ? '' : 'none'; $('kunang').style.display = nama === 'malam' ? '' : 'none';
  $('burung').style.display = nama === 'pagi' || nama === 'sore' ? '' : 'none';
  $('kawah').style.display = nama === 'malam' ? '' : 'none';
  $('bola').setAttribute('fill', s.sinar); $('halo').setAttribute('opacity', nama === 'malam' ? .45 : 1);
  [].forEach.call(svg.querySelectorAll('.awan'), function (a) { a.setAttribute('opacity', nama === 'malam' ? .14 : nama === 'sore' ? .6 : .92); });
  [].forEach.call(svg.querySelectorAll('.jendela'), function (a) { a.setAttribute('opacity', lampu ? 1 : 0); });
  [].forEach.call(svg.querySelectorAll('.kaca'), function (a) { a.setAttribute('fill', lampu ? '#ffe9b8' : '#bfe3ff'); });
  [].forEach.call(pilihan.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-jam') === nama); });
  if (sapa) sapa.textContent = s.sapa;
  stage.setAttribute('data-suasana', nama);
  letakBenda();
}

/* ---------- gerak ---------- */
function halus(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
function geser(el, x, y, s, sx) { el.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (s * (sx || 1)) + ' ' + s + ')'); }
function putarEl(el, sudut, x, y) { el.setAttribute('transform', 'rotate(' + sudut.toFixed(1) + ' ' + x + ' ' + y + ')'); }
var teksKini = '';
function bicara(teks, x, y) {
  var g = $('obrol');
  if (!teks) { g.setAttribute('opacity', 0); teksKini = ''; return; }
  if (teks !== teksKini) {
    teksKini = teks; var t = $('teksObrol'); t.textContent = teks;
    var w = (t.getComputedTextLength ? t.getComputedTextLength() : teks.length * 9) + 30, k = $('kotakObrol'); k.setAttribute('x', -w / 2); k.setAttribute('width', w);
  }
  g.setAttribute('opacity', 1); g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
}
/* satu pembeli: datang dari samping, masuk, lalu keluar membawa belanjaan */
function pembeli(id, t, dari) {
  var el = $(id), c = ((t % 16) + 16) % 16, x, y = 716, s = 1.08, arah = -dari, langkah = 0, tampil = true, tas = false, luar = 400 + dari * 520;
  if (c < 4.6) { x = luar + (400 - luar) * (c / 4.6); langkah = 1; }
  else if (c < 5.6) { var u = halus(c - 4.6); x = 400; y = 716 - 30 * u; s = 1.08 - .14 * u; langkah = 1; tampil = c < 5.4; }
  else if (c < 8) { x = 400; tampil = false; }
  else if (c < 9) { var v = halus(c - 8); x = 400; y = 686 + 30 * v; s = .94 + .14 * v; langkah = 1; tas = true; arah = dari; }
  else if (c < 13.6) { x = 400 + (luar - 400) * ((c - 9) / 4.6); langkah = 1; tas = true; arah = dari; }
  else { x = luar; tampil = false; }
  el.style.display = tampil ? '' : 'none';
  if (!tampil) return c;
  var a = langkah ? Math.sin(t * 9) : 0;
  geser(el, x, y - Math.abs(a) * 3, s, arah);
  putarEl(el.querySelector('.kk'), a * 24, -4, -32); putarEl(el.querySelector('.kn'), -a * 24, 5, -32);
  putarEl(el.querySelector('.tk'), -a * 20, -13, -68); putarEl(el.querySelector('.tn'), tas ? a * 6 : a * 20, 13, -68);
  var bawa = el.querySelector('.tas'); if (bawa) bawa.style.display = tas ? '' : 'none';
  return c;
}
var waktu = 2.6, lalu = 0, raf = 0, jalan = false;
function gambar(t) {
  var sin = Math.sin, i;
  var c1 = pembeli('o1', t, -1), c2 = pembeli('o2', t + 8, 1);
  var buka = 0;
  [c1, c2].forEach(function (c) { buka = Math.max(buka, halus((c - 3.9) / .6) * (1 - halus((c - 5.5) / .5)), halus((c - 7.5) / .5) * (1 - halus((c - 9.2) / .6))); });
  $('pKiri').setAttribute('transform', 'translate(' + (-44 * buka) + ' 0)'); $('pKanan').setAttribute('transform', 'translate(' + (44 * buka) + ' 0)');
  /* kasir */
  var sambut = (c1 > 4 && c1 < 6.4) || (c2 > 4 && c2 < 6.4), pamit = (c1 > 8.4 && c1 < 10.6) || (c2 > 8.4 && c2 < 10.6);
  putarEl($('lambai'), sambut || pamit ? -140 + sin(t * 10) * 18 : sin(t * 6) * 8, 251, 594);
  putarEl($('kepalaKasir'), sin(t * 1.6) * 4, 229, 590);
  geser($('kasir'), 0, sin(t * 2.4) * 1.5, 1);
  var kedip = (t % 3.4) < .14;
  [].forEach.call(svg.querySelectorAll('.mata circle'), function (m) { m.setAttribute('opacity', kedip ? 0 : 1); });
  bicara(sambut ? 'Selamat datang!' : pamit ? 'Terima kasih!' : '', 248, 524);
  $('layar').setAttribute('fill', (t % 2) < 1 ? '#46d6a0' : '#6ae6ff');
  /* alam */
  ['aw1', 'aw2', 'aw3'].forEach(function (id, n) { var x = ((t * (9 + n * 4) + n * 430) % 1500) - 320; $(id).setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (vy + vh * (.1 + n * .075)).toFixed(1) + ')'); });
  var burung = $('burung').children;
  for (i = 0; i < 3; i++) { var bx = ((t * 55 + i * 34) % 1400) - 300, by = vy + vh * .2 + i * 14 + sin(t * 2 + i) * 8, k = sin(t * 9 + i * 2) * 7; burung[i].setAttribute('d', 'M' + (bx - 12) + ' ' + (by - k) + 'Q' + (bx - 5) + ' ' + (by - 7) + ' ' + bx + ' ' + by + 'Q' + (bx + 5) + ' ' + (by - 7) + ' ' + (bx + 12) + ' ' + (by - k)); }
  putarEl($('ph1'), sin(t * 1.3) * 2.2, 0, -50); putarEl($('ph2'), sin(t * 1.1 + 2) * 2.2, 0, -50);
  $('tanda').setAttribute('transform', 'translate(616 512) rotate(' + (sin(t * 1.8) * 5).toFixed(1) + ' 0 -34)');
  var m = t % 11; geser($('motor'), -420 + m * 190, 768 + sin(t * 30) * .8, 1); $('motor').style.display = m < 8 ? '' : 'none';
  $('ekor').setAttribute('d', 'M14 -8Q34 -8 ' + (32 + sin(t * 2.5) * 6).toFixed(1) + ' ' + (-30 - sin(t * 2.5) * 4).toFixed(1));
  var kn = $('kunang').children;
  for (i = 0; i < kn.length; i++) { kn[i].setAttribute('cx', (60 + i * 53 + sin(t * .7 + i) * 30).toFixed(1)); kn[i].setAttribute('cy', (590 + (i % 4) * 26 + sin(t * 1.1 + i * 2) * 22).toFixed(1)); kn[i].setAttribute('opacity', (.5 + .5 * sin(t * 3 + i * 1.7)).toFixed(2)); }
  $('jauh').setAttribute('transform', 'translate(' + (-mx * 14).toFixed(1) + ' 0)');
}
function putar(now) {
  if (!jalan) return;
  raf = requestAnimationFrame(putar);
  if (lalu && now - lalu < 15) return;
  waktu += Math.min(.06, (now - (lalu || now)) / 1000); lalu = now;
  gambar(waktu);
}
function mulai() { if (jalan || tenang || auth.hidden || document.hidden) return; jalan = true; lalu = 0; raf = requestAnimationFrame(putar); }
function henti() { jalan = false; cancelAnimationFrame(raf); }
pilihan.addEventListener('click', function (e) { var b = e.target.closest('[data-jam]'); if (!b) return; pilih = b.getAttribute('data-jam'); atur(pilih); if (!jalan) gambar(waktu); });
window.addEventListener('pointermove', function (e) { if (!auth.hidden && e.pointerType !== 'touch') mx = e.clientX / window.innerWidth - .5; }, { passive: true });
new MutationObserver(function () { if (auth.hidden) henti(); else { atur(pilih || jamKini()); ukur(); mulai(); } }).observe(auth, { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', function () { if (document.hidden) henti(); else { atur(pilih || jamKini()); mulai(); } });
setInterval(function () { if (!pilih && !auth.hidden && kini !== jamKini()) atur(jamKini()); }, 60000);
if (window.ResizeObserver) new ResizeObserver(ukur).observe(stage); else window.addEventListener('resize', ukur);
window.__toko = { jalan: function () { return jalan; }, pada: function (t) { henti(); waktu = t; gambar(t); } };
/* ---------- nama toko milik pengguna ----------
   Halaman login belum boleh membaca database, jadi nama toko diingat di perangkat ini
   setiap kali pemiliknya/kasirnya masuk. Perangkat yang belum pernah masuk tetap "Tokoku". */
var NAMA = 'tokoku:namaToko', papanTeks = svg.querySelector('#papan text'), merek = stage.querySelector('.stage-top span'), kartu = document.getElementById('authCard');
function namaToko() { try { return (localStorage.getItem(NAMA) || '').trim(); } catch (e) { return ''; } }
function pasangNama() {
  var n = namaToko() || 'Tokoku', besar = n.toUpperCase();
  if (papanTeks.textContent !== besar) papanTeks.textContent = besar;
  var panjang = besar.length;
  papanTeks.setAttribute('font-size', panjang > 14 ? 28 : panjang > 10 ? 34 : 42);
  papanTeks.setAttribute('letter-spacing', panjang > 10 ? 1 : 4);
  /* nama yang sangat panjang dirapatkan agar tetap di dalam papan */
  papanTeks.removeAttribute('textLength'); papanTeks.removeAttribute('lengthAdjust');
  if (papanTeks.getComputedTextLength() > 280) { papanTeks.setAttribute('textLength', 280); papanTeks.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  if (merek && merek.textContent !== besar) merek.textContent = besar;
  judul();
}
function judul() {
  var h = kartu && kartu.querySelector('h2'), n = namaToko();
  if (h && n && /^Selamat Datang di /.test(h.textContent) && h.textContent !== 'Selamat Datang di ' + n) h.textContent = 'Selamat Datang di ' + n;
}
if (kartu) new MutationObserver(judul).observe(kartu, { childList: true, subtree: true });
new MutationObserver(function () { if (!auth.hidden) pasangNama(); }).observe(auth, { attributes: true, attributeFilter: ['hidden'] });
if (window.TK) window.TK.HOOK.head.push(function () {
  var t = window.TK.D() && window.TK.D().toko, n = t && t.nama;
  if (n) try { localStorage.setItem(NAMA, n); } catch (e) { }
});

atur(jamKini()); ukur(); gambar(waktu); pasangNama(); mulai();
})();
